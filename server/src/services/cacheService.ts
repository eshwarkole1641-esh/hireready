import crypto from 'node:crypto';
import NodeCache from 'node-cache';

/**
 * Cache statistics snapshot for observability and testing.
 */
export interface CacheStats {
  hits: number;
  misses: number;
  keys: number;
}

/**
 * In-memory TTL cache keyed by deterministic SHA-256 hashes of endpoint + payload.
 * Prevents redundant Gemini API calls for identical requests.
 */
export class CacheService {
  private readonly cache: NodeCache;
  private readonly maxKeys: number;
  private hits = 0;
  private misses = 0;

  /**
   * @param ttlSeconds Default cache entry time-to-live in seconds.
   * @param maxKeys Maximum cached entries retained in memory before oldest eviction.
   */
  constructor(ttlSeconds = 3600, maxKeys = 500) {
    this.maxKeys = maxKeys;
    this.cache = new NodeCache({
      stdTTL: ttlSeconds,
      checkperiod: 600,
      maxKeys,
      useClones: false,
    });
  }

  /**
   * Produces a deterministic SHA-256 hash key for an endpoint and normalized payload.
   * @param namespace Logical route or operation identifier.
   * @param payload Request payload object.
   * @returns Hexadecimal SHA-256 digest.
   */
  public buildKey(namespace: string, payload: unknown): string {
    const canonical = this.canonicalize(payload);
    return crypto.createHash('sha256').update(`${namespace}:${canonical}`).digest('hex');
  }

  /**
   * Retrieves a cached value by key, updating internal hit/miss counters.
   */
  public get<T>(key: string): T | undefined {
    const value = this.cache.get<T>(key);
    if (value !== undefined) {
      this.hits += 1;
      return value;
    }
    this.misses += 1;
    return undefined;
  }

  /**
   * Stores a value in the cache under the specified key, evicting the oldest entry if full.
   */
  public set<T>(key: string, value: T, ttlSeconds?: number): boolean {
    const keys = this.cache.keys();
    if (keys.length >= this.maxKeys && !this.cache.has(key)) {
      const oldestKey = keys[0];
      if (oldestKey) {
        this.cache.del(oldestKey);
      }
    }
    if (ttlSeconds !== undefined) {
      return this.cache.set(key, value, ttlSeconds);
    }
    return this.cache.set(key, value);
  }

  /**
   * Clears all cached entries and resets hit/miss counters.
   */
  public clear(): void {
    this.cache.flushAll();
    this.hits = 0;
    this.misses = 0;
  }

  /**
   * Returns current cache hit/miss counts and active key count.
   */
  public getStats(): CacheStats {
    return {
      hits: this.hits,
      misses: this.misses,
      keys: this.cache.keys().length,
    };
  }

  private canonicalize(value: unknown): string {
    if (value === null || typeof value !== 'object') {
      return JSON.stringify(value);
    }
    if (Array.isArray(value)) {
      return `[${value.map((item) => this.canonicalize(item)).join(',')}]`;
    }
    const entries = Object.entries(value as Record<string, unknown>).sort(([a], [b]) =>
      a.localeCompare(b),
    );
    return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${this.canonicalize(v)}`).join(',')}}`;
  }
}

export const defaultCacheService = new CacheService();
