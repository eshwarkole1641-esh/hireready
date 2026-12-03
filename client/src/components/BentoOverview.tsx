import { ArrowUpRight, CheckCircle2, Circle, Sparkles } from 'lucide-react';
import type {
  EcosystemBlockProgress,
  ReadinessSnapshot,
  StudentProfile,
  WorkspaceTab,
} from '../types/career';

interface BentoOverviewProps {
  profile: StudentProfile;
  readiness: ReadinessSnapshot;
  ecosystemBlocks: EcosystemBlockProgress[];
  completedModulesCount: number;
  lastCacheHit: boolean | null;
  onSelectTab: (tab: WorkspaceTab) => void;
}

export function BentoOverview({
  profile,
  readiness,
  ecosystemBlocks,
  completedModulesCount,
  lastCacheHit,
  onSelectTab,
}: BentoOverviewProps) {
  return (
    <section aria-labelledby="clarity-os-heading" className="space-y-6">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="lg:col-span-8 rounded-2xl border border-slate-800 bg-[#121824] p-6 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span>Career Clarity OS</span>
              <span aria-hidden="true">·</span>
              <span>{profile.currentSemester}</span>
              <span aria-hidden="true">·</span>
              <span>Target: {profile.targetRole}</span>
              {lastCacheHit !== null && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-slate-300">
                    {lastCacheHit ? 'Cached Response (<5ms)' : 'Fresh Structured Synthesis'}
                  </span>
                </>
              )}
            </div>
            <h1
              id="clarity-os-heading"
              className="mt-2 text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl"
            >
              From &ldquo;{profile.collegeTopic}&rdquo; to Production Proof-of-Work
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
              {profile.confusionNote}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onSelectTab('jury')}
              className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
            >
              <span>Enter Hiring Jury (Defend 20%)</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('projects')}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#0B0F17] px-4 py-2 text-xs font-semibold text-slate-200 hover:border-slate-500 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <span>Generate Anti-Tutorial Spec</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('resume')}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-[#0B0F17] px-4 py-2 text-xs font-semibold text-slate-200 hover:border-slate-500 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <span>Run Resume Surgery</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-2xl border border-slate-800 bg-[#121824] p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-200">Industry Readiness</h2>
              <span className="text-xs font-medium text-emerald-300">{readiness.tier}</span>
            </div>
            <div className="mt-3 flex items-baseline gap-3">
              <span className="text-4xl font-bold font-mono tabular-nums text-slate-50">
                {readiness.score}%
              </span>
              <span className="text-xs font-mono tabular-nums text-slate-400">
                {completedModulesCount}/8 modules verified
              </span>
            </div>
            <div
              className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#0B0F17]"
              role="progressbar"
              aria-valuenow={readiness.score}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Industry Readiness Score"
            >
              <div
                className="h-full bg-emerald-400 transition-all duration-300"
                style={{ width: `${readiness.score}%` }}
              />
            </div>
          </div>

          <dl className="mt-5 grid grid-cols-3 gap-2 border-t border-slate-800 pt-4 text-xs">
            <div>
              <dt className="text-slate-400">Roadmap</dt>
              <dd className="mt-0.5 font-mono tabular-nums font-semibold text-slate-100">
                {readiness.breakdown.roadmapPoints}/45
              </dd>
            </div>
            <div>
              <dt className="text-slate-400">Hiring Jury</dt>
              <dd className="mt-0.5 font-mono tabular-nums font-semibold text-slate-100">
                {readiness.breakdown.juryPoints}/35
              </dd>
            </div>
            <div>
              <dt className="text-slate-400">Coverage</dt>
              <dd className="mt-0.5 font-mono tabular-nums font-semibold text-slate-100">
                {readiness.breakdown.coveragePoints}/20
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-100">
            8-Module HireReadyOS Execution Matrix
          </h2>
          <span className="text-xs text-slate-400">
            Select any block to inspect or execute deliverables
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ecosystemBlocks.map((block) => (
            <button
              key={block.id}
              type="button"
              onClick={() => onSelectTab(block.tab)}
              className="group text-left rounded-xl border border-slate-800 bg-[#121824] p-5 hover:border-sky-500/60 hover:bg-[#151D2B] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono tabular-nums text-slate-400">
                  0{block.id}. {block.name}
                </span>
                {block.completed ? (
                  <span className="inline-flex items-center gap-1 text-emerald-300 font-medium">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Verified</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-slate-400">
                    <Circle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Pending</span>
                  </span>
                )}
              </div>
              <h3 className="mt-2.5 text-sm font-semibold text-slate-50 group-hover:text-sky-300 transition-colors">
                {block.moduleTitle}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400 line-clamp-2">
                {block.summary}
              </p>
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-[#121824] p-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Sparkles className="mt-0.5 h-4 w-4 text-amber-400 shrink-0" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-slate-100">
              Unlocked Opportunity Gates ({readiness.unlockedGates.length}/4)
            </p>
            <p className="mt-0.5 text-xs text-slate-400">{readiness.unlockedGates.join(' · ')}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onSelectTab('opportunities')}
          className="rounded-lg border border-slate-700 bg-[#0B0F17] px-4 py-2 text-xs font-semibold text-slate-100 hover:border-sky-500 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          Open Action Hub
        </button>
      </div>
    </section>
  );
}
