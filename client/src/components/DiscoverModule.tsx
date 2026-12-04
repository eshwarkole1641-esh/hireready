import { FormEvent, useState } from 'react';
import { Briefcase, Cpu } from 'lucide-react';
import type { DiscoverData, StudentProfile } from '../types/career';
import { SkeletonLoader } from './SkeletonLoader';

interface DiscoverModuleProps {
  profile: StudentProfile;
  data: DiscoverData | null;
  isLoading: boolean;
  onTranslate: (input: {
    topic: string;
    currentSemester: string;
    targetDomain: string;
  }) => Promise<void>;
}

export function DiscoverModule({ profile, data, isLoading, onTranslate }: DiscoverModuleProps) {
  const [topic, setTopic] = useState(profile.collegeTopic);
  const [targetDomain, setTargetDomain] = useState(profile.targetRole);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onTranslate({
      topic,
      currentSemester: profile.currentSemester,
      targetDomain,
    });
  };

  return (
    <section aria-labelledby="discover-heading" className="space-y-6">
      <div className="rounded-2xl border border-cyan-500/35 bg-[#111827] p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-medium text-cyan-300">Module 01 · Discover</p>
            <h2 id="discover-heading" className="mt-1 text-2xl font-bold text-white">
              Industry Reality Translator
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              Translate college syllabus topics into real production workloads and 3 distinct
              engineering tracks.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-4">
          <div className="md:col-span-2">
            <label htmlFor="discover-topic" className="block text-xs font-medium text-slate-200">
              College Topic or Concept
            </label>
            <input
              id="discover-topic"
              type="text"
              required
              minLength={2}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g., Arrays & Sliding Window, SQL Joins, OS Semaphores"
              className="mt-1.5 w-full rounded-lg border border-slate-700/90 bg-[#090D16] px-3.5 py-2.5 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            />
          </div>

          <div>
            <label htmlFor="discover-domain" className="block text-xs font-medium text-slate-200">
              Target Domain
            </label>
            <input
              id="discover-domain"
              type="text"
              value={targetDomain}
              onChange={(e) => setTargetDomain(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-700/90 bg-[#090D16] px-3.5 py-2.5 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full min-h-[42px] rounded-lg bg-gradient-to-r from-cyan-400 to-emerald-400 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:from-cyan-300 hover:to-emerald-300 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            >
              {isLoading ? 'Translating...' : 'Translate to Production'}
            </button>
          </div>
        </form>
      </div>

      {isLoading && (
        <SkeletonLoader
          label="Mapping coursework to production systems and career paths..."
          rows={4}
        />
      )}

      {!isLoading && !data && (
        <div className="rounded-xl border border-slate-800/90 bg-[#111827] p-8 text-center">
          <p className="text-sm text-slate-300">
            Enter any college subject above to see why engineering teams actually use it in
            production.
          </p>
        </div>
      )}

      {!isLoading && data && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-800/90 bg-[#111827] p-6">
              <h3 className="text-sm font-semibold text-white">Why Industry Needs This</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{data.topicSummary}</p>
            </div>
            <div className="rounded-xl border border-amber-500/35 bg-[#111827] p-6">
              <h3 className="text-sm font-semibold text-amber-300">
                The Blind Grind Trap to Avoid
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{data.blindGrindTrap}</p>
            </div>
          </div>

          <div>
            <h3 className="mb-3 flex items-center gap-2 text-base font-semibold text-white">
              <Cpu className="h-4 w-4 text-cyan-400 shrink-0" aria-hidden="true" />
              <span>Real-World Production Use Cases</span>
            </h3>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {data.productionUseCases.map((useCase, idx) => (
                <article
                  key={idx}
                  className="rounded-xl border border-slate-800/90 bg-[#111827] p-5 flex flex-col justify-between"
                >
                  <div>
                    <p className="text-xs font-medium text-cyan-300">{useCase.companyContext}</p>
                    <h4 className="mt-2 text-sm font-semibold text-white">
                      {useCase.systemProblem}
                    </h4>
                    <p className="mt-2 text-xs leading-relaxed text-slate-300">
                      {useCase.howTopicSolvesIt}
                    </p>
                  </div>
                  <p className="mt-4 border-t border-slate-800 pt-3 text-xs font-mono text-emerald-300">
                    Impact: {useCase.measurableImpact}
                  </p>
                </article>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-3 flex items-center gap-2 text-base font-semibold text-white">
              <Briefcase className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
              <span>3 Concrete Industry Career Paths</span>
            </h3>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              {data.careerPaths.map((path, idx) => (
                <article
                  key={idx}
                  className="rounded-xl border border-violet-500/30 bg-[#111827] p-5 space-y-4"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-emerald-300">{path.track}</span>
                    <span className="font-mono tabular-nums text-amber-300">
                      {path.salaryBandIndia}
                    </span>
                  </div>
                  <h4 className="text-base font-semibold text-white">{path.roleTitle}</h4>
                  <div>
                    <p className="text-xs font-medium text-slate-400">Day-in-the-Life Breakdown</p>
                    <ul className="mt-2 space-y-1.5 text-xs text-slate-300 list-disc pl-4">
                      {path.dayInTheLife.map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="border-t border-slate-800 pt-3">
                    <p className="text-xs text-slate-400">
                      Core Skills:{' '}
                      <span className="text-slate-200">
                        {path.coreProductionSkills.join(' · ')}
                      </span>
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
