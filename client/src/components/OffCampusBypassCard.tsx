import { FormEvent, useState } from 'react';
import { ArrowRight, Check, Copy, GitPullRequest, Shield, Sparkles } from 'lucide-react';
import type {
  CodeAuditData,
  JuryEvaluationData,
  OutreachData,
  StudentProfile,
} from '../types/career';

interface OffCampusBypassCardProps {
  profile: StudentProfile;
  codeAuditData?: CodeAuditData | null;
  juryEvaluationData?: JuryEvaluationData | null;
  bypassData: OutreachData | null;
  isLoading: boolean;
  onPersonalize: (input: {
    targetStartup: string;
    targetRole: string;
    proofHighlight: string;
    cgpaConstraint: string;
  }) => Promise<void>;
  onOpenOutreach?: () => void;
}

export function OffCampusBypassCard({
  profile,
  codeAuditData,
  juryEvaluationData,
  bypassData,
  isLoading,
  onPersonalize,
  onOpenOutreach,
}: OffCampusBypassCardProps) {
  const [targetStartup, setTargetStartup] = useState('Early-Stage FinTech / DevTools Startup');
  const [cgpaConstraint, setCgpaConstraint] = useState(
    'Bypassing 7.5+ CGPA campus cutoffs and Tier-2/3 resume filters through public mini-PR proof.',
  );
  const [copiedDm, setCopiedDm] = useState(false);

  const primaryStack = profile.coreStack
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 3)
    .join(' · ');

  const verifiedHook =
    codeAuditData?.juryDefenseHook ||
    (juryEvaluationData
      ? `${juryEvaluationData.verdictStatus} (${juryEvaluationData.scores.overallScore}/100 Hiring Jury score)`
      : `reproducible ${primaryStack || profile.coreStack} edge-case fix + benchmark`);

  const starterFourLineDm = [
    `Hi Team at ${targetStartup} — noticed an edge case around ${primaryStack || 'API reliability'} in your public workflow.`,
    `I shipped a minimal fix with tests & latency notes (${verifiedHook}) rather than sending a generic resume.`,
    `Would love 5 mins of feedback from an engineer on your ${profile.targetRole} team — happy to link the PR diff.`,
    `Built by ${profile.fullName} (${profile.currentSemester} · Proof-First Portfolio).`,
  ].join('\n');

  const activeDmText = bypassData
    ? `${bypassData.primaryMessage.subject}\n\n${bypassData.primaryMessage.body}`
    : starterFourLineDm;

  const starterTactics = [
    {
      step: '01',
      accent: 'text-cyan-300 border-cyan-500/35',
      title: 'Spot Real Startup Friction (20m)',
      detail: `Clone a target startup's open SDK, docs, or signup API and isolate 1 reproducible ${primaryStack || profile.coreStack} bug or p99 bottleneck.`,
    },
    {
      step: '02',
      accent: 'text-violet-300 border-violet-500/35',
      title: 'Ship a Focused Mini-PR + Gist (60m)',
      detail: `Push a clean patch with 2 regression unit tests and before/after timings—founders inspect working diffs when campus filters block low CGPA.`,
    },
    {
      step: '03',
      accent: 'text-emerald-300 border-emerald-500/35',
      title: 'Send the 4-Line Founder DM (5m)',
      detail: `Skip HR portals: message a founding engineer or CTO directly with your PR link, measurable delta, and request for a brief code review.`,
    },
  ];

  const handleCopyDm = async () => {
    try {
      await navigator.clipboard?.writeText(activeDmText);
      setCopiedDm(true);
      window.setTimeout(() => setCopiedDm(false), 1800);
    } catch {
      // Clipboard API may be blocked in restricted iframe contexts
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onPersonalize({
      targetStartup: targetStartup.trim() || 'High-Growth Product Startup',
      targetRole: profile.targetRole,
      proofHighlight: `Verified ${profile.targetRole} proof using ${profile.coreStack}: ${verifiedHook}`,
      cgpaConstraint: cgpaConstraint.trim(),
    });
  };

  return (
    <article
      aria-labelledby="cgpa-shield-heading"
      className="rounded-2xl border border-violet-500/40 bg-gradient-to-br from-[#111827] via-[#131A2E] to-[#0D1322] p-6 space-y-5 shadow-[0_12px_36px_-18px_rgba(139,92,246,0.45)]"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-rose-300">
            <Shield className="h-4 w-4 text-violet-300 shrink-0" aria-hidden="true" />
            <span>Off-Campus &amp; CGPA Shield · Direct Proof-First Routing</span>
          </div>
          <h3 id="cgpa-shield-heading" className="mt-1 text-xl font-bold text-white">
            Tier-2/3 &amp; Low-CGPA Bypass Playbook
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-300 max-w-3xl">
            Stop getting filtered by 7.5+ CGPA campus cutoffs. Ship verifiable mini-PR proof
            directly to startup engineering leaders tailored for your{' '}
            <span className="font-semibold text-white">{profile.targetRole}</span> stack.
          </p>
        </div>

        {onOpenOutreach && (
          <button
            type="button"
            onClick={onOpenOutreach}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-rose-400/45 bg-[#090D16] px-3.5 py-2 text-xs font-semibold text-rose-200 hover:border-rose-300 hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
          >
            <span>Open Outreach &amp; Tracker</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {starterTactics.map((tactic) => (
          <div
            key={tactic.step}
            className={`rounded-xl border bg-[#090D16]/90 p-4 space-y-2 ${tactic.accent}`}
          >
            <p className="text-xs font-mono font-semibold">Move {tactic.step}</p>
            <h4 className="text-sm font-semibold text-white">{tactic.title}</h4>
            <p className="text-xs leading-relaxed text-slate-300">{tactic.detail}</p>
          </div>
        ))}
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 gap-3 border-t border-slate-800/90 pt-4 lg:grid-cols-12 lg:items-end"
      >
        <div className="lg:col-span-4">
          <label htmlFor="bypass-startup" className="block text-xs font-medium text-slate-200">
            Target Startup or Public Repo Team
          </label>
          <input
            id="bypass-startup"
            type="text"
            required
            value={targetStartup}
            onChange={(e) => setTargetStartup(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-700/90 bg-[#090D16] px-3.5 py-2 text-xs text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
          />
        </div>

        <div className="lg:col-span-5">
          <label htmlFor="bypass-constraint" className="block text-xs font-medium text-slate-200">
            Campus / CGPA Hurdle Context
          </label>
          <input
            id="bypass-constraint"
            type="text"
            value={cgpaConstraint}
            onChange={(e) => setCgpaConstraint(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-slate-700/90 bg-[#090D16] px-3.5 py-2 text-xs text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
          />
        </div>

        <div className="lg:col-span-3">
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:from-violet-500 hover:to-indigo-500 disabled:opacity-60 transition-all whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{isLoading ? 'Personalizing...' : 'Personalize Playbook with AI'}</span>
          </button>
        </div>
      </form>

      <div className="rounded-xl border border-slate-800 bg-[#090D16] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs">
            <GitPullRequest className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
            <span className="font-semibold text-white">
              {bypassData ? 'AI-Personalized 4-Line Founder DM' : 'Starter 4-Line Founder DM'}
            </span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className="font-mono text-amber-300">
              {bypassData ? 'Custom Gemini Playbook' : 'Instant Template'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => void handleCopyDm()}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-700 bg-[#111827] px-3 py-1.5 text-xs font-medium text-cyan-300 hover:border-cyan-400 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            {copiedDm ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy 4-Line DM</span>
              </>
            )}
          </button>
        </div>

        <p className="whitespace-pre-line text-xs leading-relaxed text-slate-200">{activeDmText}</p>

        {bypassData && (
          <div className="border-t border-slate-800/90 pt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
            <div>
              <p className="text-xs font-semibold text-violet-300">AI Bypass Strategy</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">
                {bypassData.strategySummary}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-emerald-300">72-Hour Off-Campus Sprint</p>
              <ul className="mt-1 space-y-1 text-xs text-slate-300 list-disc pl-4">
                {bypassData.rejectionDiagnosis.recovery72HrPlan.slice(0, 3).map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
