import { describe, expect, it } from 'vitest';
import {
  MAX_PAYLOAD_BYTES,
  discoverSchema,
  juryStartSchema,
  roadmapSchema,
  sanitizeText,
} from '../src/schemas/careerSchemas';
import { CacheService } from '../src/services/cacheService';
import { GeminiService } from '../src/services/geminiService';
import { validateAndExtractPdf } from '../src/services/pdfService';
import { calculateIndustryReadiness } from '../src/services/readinessService';

describe('Zod Schemas & Sanitization', () => {
  it('strips HTML and script tags from valid inputs', () => {
    const cleaned = sanitizeText('<script>alert("xss")</script><b>Arrays</b> & Sliding Window');
    expect(cleaned).toBe('Arrays & Sliding Window');
  });

  it('validates discoverSchema and rejects pure XSS payloads', () => {
    const valid = discoverSchema.parse({
      topic: '<b>SQL Joins</b>',
      currentSemester: '6th Sem',
      targetDomain: 'Backend',
    });
    expect(valid.topic).toBe('SQL Joins');

    expect(() =>
      discoverSchema.parse({
        topic: '<script>alert(1)</script>',
      }),
    ).toThrow();
  });

  it('enforces numeric bounds on roadmapSchema weeklyHours', () => {
    const parsed = roadmapSchema.parse({
      goal: 'Backend Engineer',
      currentSkills: 'TypeScript, SQL',
      weeklyHours: '15',
    });
    expect(parsed.weeklyHours).toBe(15);

    expect(() =>
      roadmapSchema.parse({
        goal: 'Backend Engineer',
        currentSkills: 'TypeScript',
        weeklyHours: 200,
      }),
    ).toThrow();
  });

  it('requires meaningful project description length in juryStartSchema', () => {
    expect(() =>
      juryStartSchema.parse({
        projectTitle: 'Rate Limiter',
        projectDescription: 'Too short',
        claimedStack: 'Redis',
      }),
    ).toThrow();
  });
});

describe('PDF Validation Service', () => {
  it('accepts valid PDF magic bytes under 50KB', () => {
    const buffer = Buffer.from('%PDF-1.4\n1 0 obj\n(Built distributed queue)\nendobj\n%%EOF');
    const result = validateAndExtractPdf({
      fieldname: 'resumePdf',
      originalname: 'resume.pdf',
      encoding: '7bit',
      mimetype: 'application/pdf',
      size: buffer.length,
      buffer,
    } as Express.Multer.File);

    expect(result.sizeBytes).toBe(buffer.length);
    expect(result.extractedText).toContain('Built distributed queue');
  });

  it('rejects files without %PDF- signature or oversized buffers', () => {
    expect(() =>
      validateAndExtractPdf({
        originalname: 'fake.pdf',
        mimetype: 'application/pdf',
        size: 16,
        buffer: Buffer.from('MZ-not-a-pdf-file'),
      } as Express.Multer.File),
    ).toThrow(/Invalid PDF signature/);

    expect(() =>
      validateAndExtractPdf({
        originalname: 'huge.pdf',
        mimetype: 'application/pdf',
        size: MAX_PAYLOAD_BYTES + 1,
        buffer: Buffer.from('%PDF-1.4'),
      } as Express.Multer.File),
    ).toThrow(/exceeds/);
  });
});

describe('CacheService (SHA-256 TTL Cache)', () => {
  it('generates identical SHA-256 keys regardless of object key order and tracks hits/misses', () => {
    const cache = new CacheService(60);
    const keyA = cache.buildKey('discover', { topic: 'Redis', semester: '6' });
    const keyB = cache.buildKey('discover', { semester: '6', topic: 'Redis' });

    expect(keyA).toBe(keyB);
    expect(keyA).toHaveLength(64);

    expect(cache.get(keyA)).toBeUndefined();
    cache.set(keyA, { ok: true });
    expect(cache.get<{ ok: boolean }>(keyB)).toEqual({ ok: true });

    const stats = cache.getStats();
    expect(stats.misses).toBe(1);
    expect(stats.hits).toBe(1);
    expect(stats.keys).toBe(1);
  });

  it('evicts the oldest entry when maxKeys capacity is reached', () => {
    const cache = new CacheService(60, 2);
    cache.set('k1', 1);
    cache.set('k2', 2);
    cache.set('k3', 3);

    expect(cache.getStats().keys).toBe(2);
    expect(cache.get('k1')).toBeUndefined();
    expect(cache.get('k3')).toBe(3);
  });
});

describe('Industry Readiness Score Calculation', () => {
  it('computes accurate weighted scores, tiers, and unlocked gates', () => {
    const baseline = calculateIndustryReadiness({
      totalMilestones: 6,
      completedMilestones: 0,
      juryAverageScore: null,
      completedModulesCount: 0,
    });
    expect(baseline.score).toBe(0);
    expect(baseline.tier).toBe('Foundation');
    expect(baseline.unlockedGates).toEqual(['Open-Source Good First Issues']);

    const ready = calculateIndustryReadiness({
      totalMilestones: 6,
      completedMilestones: 6,
      juryAverageScore: 86,
      completedModulesCount: 8,
    });
    expect(ready.score).toBe(95);
    expect(ready.tier).toBe('Production-Ready');
    expect(ready.unlockedGates).toContain('Product & Systems Full-Time Roles');
  });
});

describe('GeminiService Configuration Guards', () => {
  it('overrides retired gemini-2.5-flash model names and surfaces AI_KEY_MISSING when unconfigured', async () => {
    const prevKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    try {
      const service = new GeminiService('gemini-2.5-flash');
      await expect(
        service.translateIndustryReality({
          topic: 'SQL Joins',
          currentSemester: '6th Sem',
          targetDomain: 'Backend',
        }),
      ).rejects.toMatchObject({
        statusCode: 503,
        code: 'AI_KEY_MISSING',
      });
    } finally {
      if (prevKey !== undefined) {
        process.env.GEMINI_API_KEY = prevKey;
      }
    }
  });
});
