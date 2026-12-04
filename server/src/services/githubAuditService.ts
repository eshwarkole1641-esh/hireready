import { AppError } from '../middleware/errorMiddleware';
import { sanitizeText } from '../schemas/careerSchemas';

export interface GitHubRepoEvidence {
  owner: string;
  repo: string;
  description: string;
  primaryLanguage: string;
  topics: string[];
  stars: number;
  topFiles: string[];
  readmeExcerpt: string;
}

const VALID_GITHUB_SEGMENT = /^[A-Za-z0-9_.-]{1,100}$/;

/**
 * Validates and extracts `{ owner, repo }` strictly from public `https://github.com/<owner>/<repo>` URLs.
 * Rejects non-HTTPS schemes, credentials, custom ports, and non-github hosts to prevent SSRF.
 */
export function parseGitHubRepoUrl(rawUrl: string): { owner: string; repo: string } {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new AppError(
      400,
      'INVALID_GITHUB_URL',
      'Enter a valid public repository URL such as https://github.com/owner/repo.',
    );
  }

  if (
    parsed.protocol !== 'https:' ||
    parsed.hostname.toLowerCase() !== 'github.com' ||
    parsed.port ||
    parsed.username ||
    parsed.password
  ) {
    throw new AppError(
      400,
      'INVALID_GITHUB_URL',
      'Only standard public https://github.com/owner/repo URLs are permitted.',
    );
  }

  const segments = parsed.pathname
    .replace(/^\/+|\/+$/g, '')
    .replace(/\.git$/i, '')
    .split('/');

  if (segments.length < 2) {
    throw new AppError(
      400,
      'INVALID_GITHUB_URL',
      'GitHub URL must include both owner and repository name.',
    );
  }

  const [owner, repo] = segments;
  if (
    !VALID_GITHUB_SEGMENT.test(owner) ||
    !VALID_GITHUB_SEGMENT.test(repo) ||
    owner === '.' ||
    owner === '..' ||
    repo === '.' ||
    repo === '..'
  ) {
    throw new AppError(
      400,
      'INVALID_GITHUB_URL',
      'Repository owner or name contains invalid text.',
    );
  }

  return { owner, repo };
}

/**
 * Safely fetches public repository metadata, root file names, and README text from `api.github.com`.
 */
export async function fetchPublicRepoEvidence(
  rawUrl: string,
  fetchImpl: typeof fetch = fetch,
): Promise<GitHubRepoEvidence> {
  const { owner, repo } = parseGitHubRepoUrl(rawUrl);
  const baseApi = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'hirereadyos-code-auditor',
  };

  let repoRes: Response;
  try {
    repoRes = await fetchImpl(baseApi, {
      headers,
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    throw new AppError(
      502,
      'GITHUB_FETCH_FAILED',
      'Unable to reach GitHub API within timeout. Paste your README or code snippet directly instead.',
    );
  }

  if (repoRes.status === 404) {
    throw new AppError(
      404,
      'GITHUB_REPO_NOT_FOUND',
      `Public repository "${owner}/${repo}" was not found. Make sure it is public or paste code below.`,
    );
  }
  if (!repoRes.ok) {
    throw new AppError(
      502,
      'GITHUB_FETCH_FAILED',
      `GitHub API returned status ${repoRes.status}. Paste your README or code snippet directly.`,
    );
  }

  const repoMeta = (await repoRes.json()) as {
    description?: string | null;
    language?: string | null;
    topics?: string[];
    stargazers_count?: number;
  };

  let topFiles: string[] = [];
  try {
    const contentsRes = await fetchImpl(`${baseApi}/contents`, {
      headers,
      signal: AbortSignal.timeout(4000),
    });
    if (contentsRes.ok) {
      const items = (await contentsRes.json()) as Array<{ name?: string; type?: string }>;
      if (Array.isArray(items)) {
        topFiles = items
          .slice(0, 30)
          .map((item) => `${item.name || 'file'}${item.type === 'dir' ? '/' : ''}`);
      }
    }
  } catch {
    // Non-fatal: continue with metadata + README
  }

  let readmeExcerpt = '';
  try {
    const readmeRes = await fetchImpl(`${baseApi}/readme`, {
      headers: {
        ...headers,
        Accept: 'application/vnd.github.raw+json',
      },
      signal: AbortSignal.timeout(4000),
    });
    if (readmeRes.ok) {
      const rawReadme = await readmeRes.text();
      readmeExcerpt = sanitizeText(rawReadme).slice(0, 6000);
    }
  } catch {
    // Non-fatal: some repos lack a README, which is itself a useful audit finding
  }

  return {
    owner,
    repo,
    description: sanitizeText(repoMeta.description || 'No description provided'),
    primaryLanguage: sanitizeText(repoMeta.language || 'Mixed / Unknown'),
    topics: Array.isArray(repoMeta.topics) ? repoMeta.topics.slice(0, 12) : [],
    stars: typeof repoMeta.stargazers_count === 'number' ? repoMeta.stargazers_count : 0,
    topFiles,
    readmeExcerpt,
  };
}
