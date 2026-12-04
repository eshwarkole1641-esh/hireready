export interface ApiEnvelope<T> {
  data: T;
  cached?: boolean;
  error?: {
    code?: string;
    message?: string;
  };
}

/**
 * Safely parses JSON server responses, guarding against empty or HTML proxy error bodies.
 */
export async function parseEnvelope<T>(
  res: Response,
  fallbackError: string,
): Promise<ApiEnvelope<T>> {
  const rawText = await res.text();
  if (!rawText) {
    if (!res.ok) {
      throw new Error(`${fallbackError} (${res.status}).`);
    }
    throw new Error('Server returned an empty response payload.');
  }
  try {
    return JSON.parse(rawText) as ApiEnvelope<T>;
  } catch {
    throw new Error(
      res.ok
        ? 'Received malformed JSON from server.'
        : `${fallbackError} (${res.status}). Please retry shortly.`,
    );
  }
}

/**
 * Executes a JSON POST request with automatic single retry on transient 503 AI contention.
 */
export async function postJson<T>(
  url: string,
  body: unknown,
): Promise<{ data: T; cached: boolean }> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(body),
    });

    const payload = await parseEnvelope<T>(res, 'Request failed');
    if (res.ok) {
      return {
        data: payload.data,
        cached: Boolean(payload.cached),
      };
    }

    const isTransientUnavailable =
      res.status === 503 && payload.error?.code === 'AI_TEMPORARILY_UNAVAILABLE';
    if (isTransientUnavailable && attempt === 0) {
      await new Promise((resolve) => setTimeout(resolve, 1200));
      continue;
    }

    throw new Error(payload.error?.message || `Request failed with status ${res.status}.`);
  }

  throw new Error('Request failed after retry.');
}
