import { FormEvent, useState } from 'react';
import { ArrowRight, Check, Code2, Copy, FolderGit2, ShieldCheck } from 'lucide-react';
import type { CodeAuditData, StudentProfile } from '../types/career';
import { SkeletonLoader } from './SkeletonLoader';

interface CodeProofModuleProps {
  profile: StudentProfile;
  data: CodeAuditData | null;
  isLoading: boolean;
  onAudit: (input: {
    repoUrl: string;
    codeOrReadme: string;
    targetRole: string;
    claimedStack: string;
  }) => Promise<void>;
  onSendToJury: (project: { title: string; description: string; stack: string }) => void;
}

const SAMPLE_SNIPPET = `// rateLimiter.ts - Redis Sliding Window Middleware
export async function checkRateLimit(redis, tenantId: string, limit: number) {
  const key = \`rl:\${tenantId}\`;
  const count = await redis.get(key);
  if (Number(count) >= limit) return false;
  await redis.incr(key);
  return true;
}`;

function getBarColor(score: number): string {
  if (score >= 85) return 'bg-gradient-to-r from-emerald-400 to-cyan-400';
  if (score >= 65) return 'bg-gradient-to-r from-cyan-400 to-blue-400';
  return 'bg-gradient-to-r from-amber-400 to-rose-400';
}

export function CodeProofModule({
  profile,
  data,
  isLoading,
  onAudit,
  onSendToJury,
}: CodeProofModuleProps) {
  const [repoUrl, setRepoUrl] = useState('');
  const [targetRole, setTargetRole] = useState(profile.targetRole);
  const [claimedStack, setClaimedStack] = useState(profile.coreStack);
  const [codeOrReadme, setCodeOrReadme] = useState(SAMPLE_SNIPPET);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onAudit({
      repoUrl: repoUrl.trim(),
      codeOrReadme: codeOrReadme.trim(),
      targetRole,
      claimedStack,
    });
  };

  const handleCopyPatch = async (idx: number, patch: string) => {
    try {
      await navigator.clipboard?.writeText(patch);
      setCopiedIdx(idx);
      window.setTimeout(() => setCopiedIdx(null), 1800);
    } catch {
      // Clipboard API may be restricted inside nested iframe sandboxes
    }
  };

  const breakdownRows = data
    ? [
        { label: 'Code Quality', value: data.metrics.codeQuality },
        { label: 'Security Hygiene', value: data.metrics.securityHygiene },
        { label: 'Testing Rigor', value: data.metrics.testingRigor },
        { label: 'Architecture Depth', value: data.metrics.architectureDepth },
        { label: 'Human Originality', value: data.metrics.aiOriginality },
      ]
    : [];

  return (
    <section aria-labelledby="code-audit-heading" className="space-y-6">
      <div className="rounded-2xl border border-blue-500/35 bg-[#111827] p-6">
        <p className="text-xs font-medium text-blue-300">
          Proof Lab · GitHub Repository &amp; Code Quality Auditor
        </p>
        <h2 id="code-audit-heading" className="mt-1 text-2xl font-bold text-white">
          Audit Your Real Code Before Recruiters Do
        </h2>
        <p className="mt-1 text-sm text-slate-300">
          Paste a public GitHub repository URL or core implementation snippet to score Code Quality,
          Security, Testing, and AI-Clone Risk with copy-ready refactor patches.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label htmlFor="audit-repo-url" className="block text-xs font-medium text-slate-200">
                Public GitHub URL (optional)
              </label>
              <input
                id="audit-repo-url"
                type="url"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/owner/repo"
                className="mt-1.5 w-full rounded-lg border border-slate-700/90 bg-[#090D16] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              />
            </div>

            <div>
              <label htmlFor="audit-role" className="block text-xs font-medium text-slate-200">
                Target Role
              </label>
              <input
                id="audit-role"
                type="text"
                required
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-700/90 bg-[#090D16] px-3.5 py-2.5 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              />
            </div>

            <div>
              <label htmlFor="audit-stack" className="block text-xs font-medium text-slate-200">
                Tech Stack
              </label>
              <input
                id="audit-stack"
                type="text"
                value={claimedStack}
                onChange={(e) => setClaimedStack(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-700/90 bg-[#090D16] px-3.5 py-2.5 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
              />
            </div>
          </div>

          <div>
            <label htmlFor="audit-code" className="block text-xs font-medium text-slate-200">
              Core Code File, Architecture Notes, or README Excerpt
            </label>
            <textarea
              id="audit-code"
              rows={5}
              value={codeOrReadme}
              onChange={(e) => setCodeOrReadme(e.target.value)}
              placeholder="Paste your critical business logic, API route, or README architecture explanation..."
              className="mt-1.5 w-full rounded-lg border border-slate-700/90 bg-[#090D16] px-3.5 py-2.5 text-xs font-mono leading-relaxed text-cyan-50 placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading || (!repoUrl.trim() && codeOrReadme.trim().length < 20)}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-gradient-to-r from-cyan-400 to-blue-400 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:from-cyan-300 hover:to-blue-300 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
          >
            <Code2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{isLoading ? 'Auditing Code Proof...' : 'Run Engineering Audit'}</span>
          </button>
        </form>
      </div>

      {isLoading && (
        <SkeletonLoader
          label="Inspecting concurrency hazards, security boundaries, test coverage, and code clarity..."
          rows={4}
        />
      )}

      {!isLoading && !data && (
        <div className="rounded-xl border border-slate-800/90 bg-[#111827] p-8 text-center space-y-3">
          <p className="text-sm text-slate-300">
            Run an audit to uncover race conditions, missing tests, and README gaps before sending
            your portfolio to hiring teams.
          </p>
          <p className="text-xs text-slate-400">
            Scores 5 dimensions: Code Quality · Security Hygiene · Testing Rigor · Architecture
            Depth · Human Originality
          </p>
        </div>
      )}

      {!isLoading && data && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-emerald-500/35 bg-[#111827] p-6 space-y-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-xs font-medium text-emerald-300">
                  Engineering Proof Score · {data.verdictLabel}
                </p>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-4xl font-bold font-mono tabular-nums text-white">
                    {data.overallScore}
                  </span>
                  <span className="text-sm font-mono text-slate-400">/100</span>
                </div>
                <p className="mt-2 max-w-2xl text-sm text-slate-300">{data.summary}</p>
              </div>

              <button
                type="button"
                onClick={() =>
                  onSendToJury({
                    title: data.repoMeta
                      ? `${data.repoMeta.owner}/${data.repoMeta.repo}`
                      : `Audited ${targetRole} Implementation`,
                    description: `${data.summary}\nKey 20% Defense Focus: ${data.juryDefenseHook}\nSnippet:\n${codeOrReadme.slice(0, 1500)}`,
                    stack: claimedStack,
                  })
                }
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-emerald-400 px-5 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-300 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
              >
                <span>Defend This Code in Jury</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </div>

            {data.repoMeta && (
              <div className="flex flex-wrap items-center gap-3 border-t border-slate-800 pt-4 text-xs text-slate-300">
                <FolderGit2 className="h-4 w-4 text-cyan-400 shrink-0" aria-hidden="true" />
                <span className="font-mono font-semibold text-white">
                  {data.repoMeta.owner}/{data.repoMeta.repo}
                </span>
                <span aria-hidden="true">·</span>
                <span>{data.repoMeta.primaryLanguage}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{data.repoMeta.stars} stars</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 border-t border-slate-800 pt-5 md:grid-cols-2 lg:grid-cols-3">
              {breakdownRows.map((row) => (
                <div
                  key={row.label}
                  className="rounded-xl border border-slate-800 bg-[#090D16] p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-200">{row.label}</span>
                    <span className="font-mono text-sm font-bold tabular-nums text-white">
                      {row.value}
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-valuenow={row.value}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={row.label}
                    className="h-2 w-full overflow-hidden rounded-full bg-slate-800"
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${getBarColor(row.value)}`}
                      style={{ width: `${Math.max(4, Math.min(100, row.value))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-base font-semibold text-white">
              Prioritized Refactor Patches ({data.topFindings.length})
            </h3>
            {data.topFindings.map((finding, idx) => (
              <article
                key={idx}
                className="rounded-xl border border-slate-800/90 bg-[#111827] p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-cyan-300">{finding.category}</span>
                  <span
                    className={`font-mono font-semibold ${
                      finding.severity === 'Critical'
                        ? 'text-rose-300'
                        : finding.severity === 'High'
                          ? 'text-amber-300'
                          : 'text-emerald-300'
                    }`}
                  >
                    {finding.severity}
                  </span>
                </div>
                <p className="text-sm font-medium text-white">{finding.issue}</p>
                <p className="text-xs leading-relaxed text-slate-300">{finding.concreteFix}</p>

                <div className="rounded-lg border border-slate-800 bg-[#090D16] p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-slate-400">Suggested Fix Patch</span>
                    <button
                      type="button"
                      onClick={() => void handleCopyPatch(idx, finding.codePatch)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300 hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded"
                    >
                      {copiedIdx === idx ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy Patch</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="overflow-x-auto text-xs font-mono leading-relaxed text-emerald-200 whitespace-pre-wrap">
                    {finding.codePatch}
                  </pre>
                </div>
              </article>
            ))}
          </div>

          <div className="rounded-xl border border-cyan-500/30 bg-[#111827] p-5 flex items-start gap-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 text-cyan-400 shrink-0" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-semibold text-white">README Proof Upgrade</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                {data.readmeUpgradeSummary}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
