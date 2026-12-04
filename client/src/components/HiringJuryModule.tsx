import { FormEvent, useEffect, useState } from 'react';
import { Award, Check, Copy, Pause, Play, RotateCcw, ShieldAlert, Timer } from 'lucide-react';
import type { JuryEvaluationData, JuryStartData, StudentProfile } from '../types/career';
import { SkeletonLoader } from './SkeletonLoader';

interface HiringJuryModuleProps {
  profile: StudentProfile;
  prefilledProject: { title: string; description: string; stack: string } | null;
  startData: JuryStartData | null;
  evaluationData: JuryEvaluationData | null;
  isStarting: boolean;
  isEvaluating: boolean;
  onStartJury: (input: {
    projectTitle: string;
    projectDescription: string;
    claimedStack: string;
  }) => Promise<void>;
  onEvaluateJury: (input: {
    projectTitle: string;
    projectDescription: string;
    qaPairs: Array<{ panelist: string; question: string; answer: string }>;
  }) => Promise<void>;
}

const PANEL_MEMBERS = [
  {
    role: 'Tech Lead',
    name: 'Raghav Menon',
    initials: 'RM',
    focus: '10k concurrency & failure recovery',
    image: '/src/assets/images/jury_tech_lead_1796313612832.jpg',
  },
  {
    role: 'Security Engineer',
    name: 'Ananya Deshmukh',
    initials: 'AD',
    focus: 'Input validation, auth & abuse vectors',
    image: '/src/assets/images/jury_security_eng_1796313612737.jpg',
  },
  {
    role: 'Engineering Director',
    name: 'Vikramaditya Rao',
    initials: 'VR',
    focus: 'Database trade-offs & the 20% you built',
    image: '/src/assets/images/jury_hiring_manager_1796313614291.jpg',
  },
];

const DEFAULT_PROJECT_README = `Built a Distributed Rate Limiter Gateway in Node.js and Redis to protect upstream microservices during traffic spikes.
Implemented a Sliding Window Log + Token Bucket hybrid middleware in TypeScript, backed by atomic Redis Lua scripts so concurrent instances share quota state without race conditions.
Persists audit logs asynchronously to PostgreSQL and exposes p99 latency histograms.`;

function formatClock(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function HiringJuryModule({
  profile,
  prefilledProject,
  startData,
  evaluationData,
  isStarting,
  isEvaluating,
  onStartJury,
  onEvaluateJury,
}: HiringJuryModuleProps) {
  const [projectTitle, setProjectTitle] = useState(
    prefilledProject?.title || 'Distributed Rate Limiter Gateway',
  );
  const [projectDescription, setProjectDescription] = useState(
    prefilledProject?.description || DEFAULT_PROJECT_README,
  );
  const [claimedStack, setClaimedStack] = useState(prefilledProject?.stack || profile.coreStack);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [copiedVerdict, setCopiedVerdict] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [interviewTone, setInterviewTone] = useState<'Startup Bar Raiser' | 'Product MNC Panel'>(
    'Startup Bar Raiser',
  );
  const [secondsLeft, setSecondsLeft] = useState(90);
  const [timerRunning, setTimerRunning] = useState(false);

  useEffect(() => {
    if (!timerRunning || secondsLeft <= 0) {
      return undefined;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, secondsLeft]);

  const handleStart = async (e: FormEvent) => {
    e.preventDefault();
    setAnswers({});
    setSecondsLeft(90);
    setTimerRunning(false);
    await onStartJury({
      projectTitle,
      projectDescription: `${projectDescription}\n[Panel Calibration: ${interviewTone}]`,
      claimedStack,
    });
  };

  const handleEvaluate = async (e: FormEvent) => {
    e.preventDefault();
    if (!startData) return;
    setTimerRunning(false);
    const qaPairs = startData.questions.slice(0, 5).map((q) => ({
      panelist: q.panelist,
      question: q.question,
      answer: answers[q.id]?.trim() || 'No defense provided.',
    }));
    await onEvaluateJury({ projectTitle, projectDescription, qaPairs });
  };

  const handleCopyVerdict = async () => {
    if (!evaluationData) return;
    const summaryText = [
      `HireReadyOS Hiring Jury Verdict — ${projectTitle}`,
      `Verdict: ${evaluationData.verdictStatus} (${evaluationData.scores.overallScore}/100)`,
      `Depth: ${evaluationData.scores.depthOfUnderstanding}/100 | Trade-offs: ${evaluationData.scores.tradeoffReasoning}/100 | Hireability: ${evaluationData.scores.hireability}/100`,
      `Summary: ${evaluationData.verdictSummary}`,
    ].join('\n');
    try {
      await navigator.clipboard?.writeText(summaryText);
      setCopiedVerdict(true);
      window.setTimeout(() => setCopiedVerdict(false), 2000);
    } catch {
      // Clipboard API may be blocked in restricted iframe contexts
    }
  };

  return (
    <section aria-labelledby="jury-heading" className="space-y-6">
      <div className="rounded-2xl border border-emerald-500/35 bg-[#111827] p-6 space-y-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-medium text-amber-300">
              Module 06 · The Hiring Jury: Defend Your 20%
            </p>
            <h2 id="jury-heading" className="mt-1 text-2xl font-bold text-white">
              Strict Industry Panel Cross-Examination
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-slate-300">
              AI generates 80% of boilerplate today. Submit your project README and defend the 20%
              you engineered—scalability at 10k concurrent users, database trade-offs, and security.
            </p>
          </div>

          <div
            role="group"
            aria-label="Panel difficulty calibration"
            className="flex items-center gap-1 rounded-xl border border-slate-800 bg-[#090D16] p-1 shrink-0"
          >
            {(['Startup Bar Raiser', 'Product MNC Panel'] as const).map((tone) => (
              <button
                key={tone}
                type="button"
                onClick={() => setInterviewTone(tone)}
                className={`min-h-[34px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                  interviewTone === tone
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {tone}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {PANEL_MEMBERS.map((member) => (
            <div
              key={member.role}
              className="flex items-center gap-3.5 rounded-xl border border-slate-800 bg-[#090D16] p-3.5"
            >
              {failedImages[member.role] ? (
                <div
                  aria-label={`${member.name}, ${member.role}`}
                  className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-cyan-500/40 bg-slate-900 font-mono text-sm font-semibold text-cyan-300"
                >
                  {member.initials}
                </div>
              ) : (
                <img
                  src={member.image}
                  alt={`${member.name}, ${member.role}`}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedImages((prev) => ({
                      ...prev,
                      [member.role]: true,
                    }))
                  }
                  className="h-14 w-14 rounded-lg object-cover border border-slate-700 shrink-0 bg-slate-800"
                />
              )}
              <div className="min-w-0">
                <p className="text-xs font-medium text-cyan-400">{member.role}</p>
                <p className="text-sm font-semibold text-white truncate">{member.name}</p>
                <p className="text-xs text-slate-400 truncate">{member.focus}</p>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleStart} className="space-y-4 border-t border-slate-800 pt-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="jury-title" className="block text-xs font-medium text-slate-200">
                Project Title
              </label>
              <input
                id="jury-title"
                type="text"
                required
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-700/90 bg-[#090D16] px-3.5 py-2.5 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              />
            </div>

            <div>
              <label htmlFor="jury-stack" className="block text-xs font-medium text-slate-200">
                Claimed Production Stack
              </label>
              <input
                id="jury-stack"
                type="text"
                required
                value={claimedStack}
                onChange={(e) => setClaimedStack(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-700/90 bg-[#090D16] px-3.5 py-2.5 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
              />
            </div>
          </div>

          <div>
            <label htmlFor="jury-readme" className="block text-xs font-medium text-slate-200">
              Project Description or GitHub README
            </label>
            <textarea
              id="jury-readme"
              rows={4}
              required
              minLength={20}
              value={projectDescription}
              onChange={(e) => setProjectDescription(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-700/90 bg-[#090D16] px-3.5 py-2.5 text-xs font-mono leading-relaxed text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            />
          </div>

          <button
            type="submit"
            disabled={isStarting}
            className="min-h-[42px] rounded-lg bg-gradient-to-r from-emerald-400 to-cyan-400 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:from-emerald-300 hover:to-cyan-300 disabled:opacity-60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
          >
            {isStarting ? 'Convening Jury Panel...' : 'Convene Hiring Jury (5 Tough Questions)'}
          </button>
        </form>
      </div>

      {isStarting && (
        <SkeletonLoader
          label="Panelists inspecting your README for AI boilerplate vs. true architectural ownership..."
          rows={5}
        />
      )}

      {!isStarting && startData && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-800/90 bg-[#111827] p-5">
              <h3 className="text-sm font-semibold text-white">Panel Briefing</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                {startData.panelBriefing}
              </p>
              <p className="mt-3 text-xs text-amber-300">
                Suspected Boilerplate: {startData.suspectedAiBoilerplate}
              </p>
            </div>
            <div className="rounded-xl border border-violet-500/40 bg-[#111827] p-5">
              <h3 className="text-sm font-semibold text-violet-300">
                The 20% You Must Defend Today
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                {startData.twentyPercentFocus}
              </p>
            </div>
          </div>

          <form
            onSubmit={handleEvaluate}
            className="rounded-2xl border border-slate-800/90 bg-[#111827] p-6 space-y-5"
          >
            <div className="flex flex-col gap-3 border-b border-slate-800 pb-4 sm:flex-row sm:items-center sm:justify-between">
              <h3 className="text-lg font-semibold text-white">
                Cross-Examination Defense ({startData.questions.length} Questions)
              </h3>

              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-amber-500/45 bg-[#090D16] px-3 py-2">
                <Timer className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
                <span
                  className={`font-mono text-sm font-bold tabular-nums ${
                    secondsLeft <= 15 ? 'text-rose-400' : 'text-amber-300'
                  }`}
                >
                  {formatClock(secondsLeft)}
                </span>
                <span className="text-xs text-slate-400">per question drill</span>
                <button
                  type="button"
                  onClick={() => setTimerRunning((prev) => !prev)}
                  aria-label={timerRunning ? 'Pause defense timer' : 'Start 90-second timer'}
                  className="ml-1 inline-flex items-center gap-1 rounded-md bg-slate-800 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-700"
                >
                  {timerRunning ? (
                    <>
                      <Pause className="h-3 w-3" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3" aria-hidden="true" />
                      <span>Start 90s</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTimerRunning(false);
                    setSecondsLeft(90);
                  }}
                  aria-label="Reset defense timer"
                  className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="space-y-5">
              {startData.questions.map((q, idx) => (
                <div
                  key={q.id}
                  className="rounded-xl border border-slate-800 bg-[#090D16] p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-cyan-300">
                      Question 0{idx + 1} · {q.panelist}
                    </span>
                    <span className="text-slate-400">Focus: {q.focusArea}</span>
                  </div>
                  <p className="text-sm font-medium text-white">{q.question}</p>
                  <p className="text-xs text-slate-400">
                    Panel listening for: {q.whatJuryListensFor}
                  </p>
                  <div>
                    <label htmlFor={`jury-answer-${q.id}`} className="sr-only">
                      Your defense for question {idx + 1}
                    </label>
                    <textarea
                      id={`jury-answer-${q.id}`}
                      rows={3}
                      required
                      minLength={5}
                      value={answers[q.id] || ''}
                      onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                      placeholder="Explain the exact trade-off, failure mode, or complexity reasoning—avoid vague buzzwords..."
                      className="w-full rounded-lg border border-slate-700/90 bg-[#111827] px-3.5 py-2.5 text-xs leading-relaxed text-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                    />
                  </div>
                </div>
              ))}
            </div>

            <button
              type="submit"
              disabled={isEvaluating}
              className="rounded-lg bg-gradient-to-r from-emerald-400 to-cyan-400 px-6 py-3 text-sm font-semibold text-slate-950 hover:from-emerald-300 hover:to-cyan-300 disabled:opacity-60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
            >
              {isEvaluating ? 'Scoring Defense...' : 'Submit Defense for Jury Verdict'}
            </button>
          </form>
        </div>
      )}

      {isEvaluating && (
        <SkeletonLoader
          label="Hiring Jury deliberating across Depth, Trade-off Reasoning, and Hireability..."
          rows={3}
        />
      )}

      {!isEvaluating && evaluationData && (
        <article
          aria-label="Shareable Hiring Jury Verdict Card"
          className="rounded-2xl border border-emerald-400/50 bg-gradient-to-br from-[#111827] via-[#0F1B29] to-[#090D16] p-6 space-y-6 shadow-[0_14px_40px_-20px_rgba(16,185,129,0.45)]"
        >
          <div className="flex flex-col gap-4 border-b border-slate-800 pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <Award className="mt-1 h-6 w-6 text-emerald-400 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs font-medium text-emerald-300">
                  Hiring Jury Verdict Card · {projectTitle}
                </p>
                <h3 className="mt-1 text-2xl font-bold text-white">
                  {evaluationData.verdictStatus} —{' '}
                  <span className="font-mono tabular-nums text-emerald-300">
                    {evaluationData.scores.overallScore}/100
                  </span>
                </h3>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyVerdict}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#090D16] px-4 py-2 text-xs font-semibold text-white hover:border-cyan-400 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              {copiedVerdict ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  <span>Copied Verdict</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                  <span>Copy Shareable Verdict</span>
                </>
              )}
            </button>
          </div>

          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              {
                label: 'Depth of Understanding',
                val: evaluationData.scores.depthOfUnderstanding,
                bar: 'bg-gradient-to-r from-emerald-400 to-teal-300',
              },
              {
                label: 'Trade-off Reasoning',
                val: evaluationData.scores.tradeoffReasoning,
                bar: 'bg-gradient-to-r from-cyan-400 to-blue-400',
              },
              {
                label: 'Hireability Signal',
                val: evaluationData.scores.hireability,
                bar: 'bg-gradient-to-r from-violet-400 to-emerald-400',
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-slate-800 bg-[#090D16] p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-xs text-slate-400">{item.label}</dt>
                  <dd className="text-xl font-bold font-mono tabular-nums text-white">
                    {item.val}/100
                  </dd>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800/90">
                  <div
                    className={`h-full rounded-full ${item.bar}`}
                    style={{ width: `${Math.max(4, Math.min(100, item.val))}%` }}
                  />
                </div>
              </div>
            ))}
          </dl>

          <p className="text-sm leading-relaxed text-slate-200">{evaluationData.verdictSummary}</p>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {evaluationData.panelistFeedback.map((fb, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-800 bg-[#090D16] p-4 space-y-2"
              >
                <p className="text-xs font-semibold text-cyan-400">{fb.panelist}</p>
                <p className="text-xs text-emerald-300">Strength: {fb.strengthNoted}</p>
                <p className="text-xs leading-relaxed text-slate-300">Critique: {fb.critique}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 border-t border-slate-800 pt-4">
            <div>
              <h4 className="flex items-center gap-2 text-xs font-semibold text-rose-300">
                <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Red Flags Flagged</span>
              </h4>
              <ul className="mt-2 space-y-1 text-xs text-slate-300 list-disc pl-4">
                {evaluationData.redFlagsDetected.map((flag, i) => (
                  <li key={i}>{flag}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-emerald-300">
                Immediate Hardening Actions
              </h4>
              <ul className="mt-2 space-y-1 text-xs text-slate-300 list-disc pl-4">
                {evaluationData.actionableNextSteps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ul>
            </div>
          </div>
        </article>
      )}
    </section>
  );
}
