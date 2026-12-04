import { FormEvent, useState } from 'react';
import { Ban, ChevronDown, ChevronUp, Cpu } from 'lucide-react';
import type { ProjectsData, StudentProfile } from '../types/career';
import { SkeletonLoader } from './SkeletonLoader';

interface BuildShowcaseModuleProps {
  profile: StudentProfile;
  data: ProjectsData | null;
  isLoading: boolean;
  onGenerate: (input: {
    targetRole: string;
    coreStack: string;
    experienceLevel: string;
  }) => Promise<void>;
  onSendToJury: (project: { title: string; description: string; stack: string }) => void;
}

export function BuildShowcaseModule({
  profile,
  data,
  isLoading,
  onGenerate,
  onSendToJury,
}: BuildShowcaseModuleProps) {
  const [targetRole, setTargetRole] = useState(profile.targetRole);
  const [coreStack, setCoreStack] = useState(profile.coreStack);
  const [expandedRubricIdx, setExpandedRubricIdx] = useState<number | null>(0);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onGenerate({
      targetRole,
      coreStack,
      experienceLevel: profile.currentSemester,
    });
  };

  return (
    <section aria-labelledby="projects-heading" className="space-y-6">
      <div className="rounded-2xl border border-amber-500/35 bg-[#111827] p-6">
        <p className="text-xs font-medium text-amber-300">Module 04 · Build &amp; Showcase</p>
        <h2 id="projects-heading" className="mt-1 text-2xl font-bold text-white">
          Anti-Tutorial Project Generator
        </h2>
        <p className="mt-1 text-sm text-slate-300">
          Explicitly rejects tutorial clones (Netflix, Spotify, To-Do) and generates 3
          industry-grade problem statements with concurrency, latency, and trade-off constraints.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-4">
          <div>
            <label htmlFor="proj-role" className="block text-xs font-medium text-slate-200">
              Target Role
            </label>
            <input
              id="proj-role"
              type="text"
              required
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-700/90 bg-[#090D16] px-3.5 py-2.5 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="proj-stack" className="block text-xs font-medium text-slate-200">
              Engineering Stack
            </label>
            <input
              id="proj-stack"
              type="text"
              required
              value={coreStack}
              onChange={(e) => setCoreStack(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-700/90 bg-[#090D16] px-3.5 py-2.5 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full min-h-[42px] rounded-lg bg-gradient-to-r from-amber-400 to-orange-400 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:from-amber-300 hover:to-orange-300 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              {isLoading ? 'Designing Specs...' : 'Generate Non-Clone Specs'}
            </button>
          </div>
        </form>
      </div>

      {isLoading && (
        <SkeletonLoader
          label="Eliminating tutorial clones and drafting production constraints..."
          rows={4}
        />
      )}

      {!isLoading && !data && (
        <div className="rounded-xl border border-slate-800/90 bg-[#111827] p-8 text-center space-y-3">
          <p className="text-sm text-slate-300">
            Generate 3 production-constrained capstone briefs tailored to your stack.
          </p>
          <p className="text-xs text-slate-400">
            Banned Clones: Netflix Clone · Spotify UI · To-Do List · Weather App
          </p>
        </div>
      )}

      {!isLoading && data && (
        <div className="space-y-6">
          <div className="rounded-xl border border-rose-500/35 bg-[#111827] p-4 flex flex-wrap items-center gap-3">
            <Ban className="h-4 w-4 text-rose-400 shrink-0" aria-hidden="true" />
            <span className="text-xs font-semibold text-rose-300">Explicitly Banned Clones:</span>
            <span className="text-xs text-slate-300">{data.bannedClones.join(' · ')}</span>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {data.projects.map((proj, idx) => {
              const isExpanded = expandedRubricIdx === idx;
              return (
                <article
                  key={idx}
                  className="rounded-2xl border border-slate-800/90 bg-[#111827] p-6 flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-xs font-mono text-amber-300">
                      <Cpu className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>Problem Spec 0{idx + 1}</span>
                    </div>
                    <h3 className="text-lg font-semibold text-white">{proj.title}</h3>
                    <p className="text-xs leading-relaxed text-slate-300">
                      {proj.problemStatement}
                    </p>

                    <div>
                      <h4 className="text-xs font-semibold text-slate-200">
                        Production Constraints
                      </h4>
                      <ul className="mt-1.5 space-y-1 text-xs text-slate-300 list-disc pl-4">
                        {proj.engineeringConstraints.map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-xs font-semibold text-slate-200">
                        Architectural Trade-offs
                      </h4>
                      {proj.architecturalTradeoffs.map((t, i) => (
                        <div
                          key={i}
                          className="rounded-lg border border-slate-800 bg-[#090D16] p-3"
                        >
                          <p className="text-xs font-medium text-white">{t.decision}</p>
                          <p className="mt-1 text-xs text-slate-400">
                            {t.optionA} vs. {t.optionB}
                          </p>
                          <p className="mt-1 text-xs font-medium text-emerald-300">
                            Pick: {t.recommendedChoice}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-lg border border-amber-500/35 bg-amber-500/10 p-3">
                      <p className="text-xs font-semibold text-amber-300">
                        The 20% Originality Hook
                      </p>
                      <p className="mt-1 text-xs text-slate-200">
                        {proj.twentyPercentOriginalityHook}
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-slate-800 pt-4 space-y-3">
                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      onClick={() => setExpandedRubricIdx(isExpanded ? null : idx)}
                      className="flex w-full items-center justify-between text-xs font-semibold text-slate-200 hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded"
                    >
                      <span>Hireability Rubric ({proj.hireabilityRubric.length} criteria)</span>
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                      )}
                    </button>

                    {isExpanded && (
                      <ul className="space-y-1 text-xs text-slate-300 list-disc pl-4">
                        {proj.hireabilityRubric.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        onSendToJury({
                          title: proj.title,
                          description: `${proj.problemStatement}\nConstraints: ${proj.engineeringConstraints.join('; ')}\nOriginal 20% Hook: ${proj.twentyPercentOriginalityHook}`,
                          stack: coreStack,
                        })
                      }
                      className="w-full rounded-lg border border-cyan-400/45 bg-[#090D16] px-4 py-2 text-xs font-semibold text-cyan-300 hover:bg-cyan-400 hover:text-slate-950 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                    >
                      Defend This Spec in Hiring Jury
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
