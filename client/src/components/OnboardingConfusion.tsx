import { FormEvent, useState } from 'react';
import { ArrowRight, Compass, Layers, ShieldCheck } from 'lucide-react';
import type { StudentProfile } from '../types/career';

interface OnboardingConfusionProps {
  initialProfile: StudentProfile;
  onLaunch: (profile: StudentProfile) => Promise<void>;
  isLaunching: boolean;
}

const CONFUSION_PRESETS: Array<{
  label: string;
  topic: string;
  targetRole: string;
  coreStack: string;
  note: string;
}> = [
  {
    label: 'Arrays & Sliding Window',
    topic: 'Arrays & Sliding Window',
    targetRole: 'Backend Software Engineer',
    coreStack: 'TypeScript, Node.js, PostgreSQL, Redis',
    note: 'I memorize LeetCode patterns for placements, but I have no idea how sliding windows run inside real backend infrastructure.',
  },
  {
    label: 'React & REST APIs',
    topic: 'React & REST APIs',
    targetRole: 'Full-Stack Product Engineer',
    coreStack: 'React, TypeScript, Express, PostgreSQL',
    note: 'I followed YouTube clone tutorials with AI autocomplete, yet I struggle to explain caching, race conditions, or state architecture.',
  },
  {
    label: 'SQL Joins & Normalization',
    topic: 'SQL Joins & Database Normalization',
    targetRole: 'Data & Platform Engineer',
    coreStack: 'PostgreSQL, Python, Docker, FastAPI',
    note: 'College DB exams focus on 3NF theory, while job descriptions ask about query plans, indexing trade-offs, and read replicas.',
  },
];

export function OnboardingConfusion({
  initialProfile,
  onLaunch,
  isLaunching,
}: OnboardingConfusionProps) {
  const [formState, setFormState] = useState<StudentProfile>(initialProfile);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    await onLaunch(formState);
  };

  return (
    <section
      id="confusion-intake"
      aria-labelledby="onboarding-heading"
      className="mx-auto max-w-[1320px] px-6 py-10"
    >
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#121824] p-8">
          <div>
            <p className="text-xs font-medium text-sky-400">
              Phase 01 · Career Confusion Input to Career Clarity OS
            </p>
            <h1
              id="onboarding-heading"
              className="mt-3 text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl"
            >
              Stop grinding blind DSA and tutorial clones. Prove what you actually engineered.
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-300">
              Engineering students routinely lose interviews not because they cannot prompt an LLM,
              but because they cannot connect college theory to production constraints or defend the
              20% AI did not write.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 border-t border-slate-800 pt-6 sm:grid-cols-3">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                <Compass className="h-4 w-4 text-sky-400 shrink-0" aria-hidden="true" />
                <span>Reality Translation</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                Maps college topics directly to rate limiters, query planners, and 3 career tracks.
              </p>
            </div>
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                <Layers className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
                <span>Anti-Tutorial Specs</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                Bans Netflix/To-Do clones in favor of latency, concurrency, and messy-data builds.
              </p>
            </div>
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                <ShieldCheck className="h-4 w-4 text-amber-400 shrink-0" aria-hidden="true" />
                <span>Hiring Jury Defense</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                3-person panel cross-examines your 10k-user scale & database trade-offs.
              </p>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="lg:col-span-6 rounded-2xl border border-slate-800 bg-[#121824] p-8 flex flex-col justify-between"
          aria-describedby="preset-helper"
        >
          <div className="space-y-5">
            <div>
              <h2 className="text-xl font-semibold text-slate-50">
                Configure Your Clarity Baseline
              </h2>
              <p id="preset-helper" className="mt-1 text-sm text-slate-400">
                Pick a common college bottleneck or enter your own syllabus topic and stack.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {CONFUSION_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() =>
                      setFormState((prev) => ({
                        ...prev,
                        collegeTopic: preset.topic,
                        targetRole: preset.targetRole,
                        coreStack: preset.coreStack,
                        confusionNote: preset.note,
                      }))
                    }
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 ${
                      formState.collegeTopic === preset.topic
                        ? 'border-sky-400 bg-sky-500/15 text-sky-200'
                        : 'border-slate-700 bg-[#0B0F17] text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="college-topic-input"
                  className="block text-xs font-medium text-slate-200"
                >
                  What are you studying in college right now?
                </label>
                <input
                  id="college-topic-input"
                  type="text"
                  required
                  minLength={2}
                  value={formState.collegeTopic}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, collegeTopic: e.target.value }))
                  }
                  placeholder="e.g., Arrays & Sliding Window"
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                />
              </div>

              <div>
                <label
                  htmlFor="semester-input"
                  className="block text-xs font-medium text-slate-200"
                >
                  Current Semester & Degree
                </label>
                <input
                  id="semester-input"
                  type="text"
                  required
                  value={formState.currentSemester}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, currentSemester: e.target.value }))
                  }
                  placeholder="e.g., 6th Semester B.Tech CSE"
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="target-role-input"
                  className="block text-xs font-medium text-slate-200"
                >
                  Target Engineering Role
                </label>
                <input
                  id="target-role-input"
                  type="text"
                  required
                  value={formState.targetRole}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, targetRole: e.target.value }))
                  }
                  placeholder="e.g., Backend Software Engineer"
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                />
              </div>

              <div>
                <label
                  htmlFor="weekly-hours-input"
                  className="block text-xs font-medium text-slate-200"
                >
                  Weekly Execution Hours
                </label>
                <input
                  id="weekly-hours-input"
                  type="number"
                  min={2}
                  max={80}
                  required
                  value={formState.weeklyHours}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      weeklyHours: Number(e.target.value) || 10,
                    }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3.5 py-2.5 text-sm font-mono tabular-nums text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="core-stack-input"
                className="block text-xs font-medium text-slate-200"
              >
                Current Stack & Tools
              </label>
              <input
                id="core-stack-input"
                type="text"
                required
                value={formState.coreStack}
                onChange={(e) => setFormState((prev) => ({ ...prev, coreStack: e.target.value }))}
                placeholder="e.g., TypeScript, Node.js, PostgreSQL, Docker"
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              />
            </div>

            <div>
              <label
                htmlFor="confusion-note-input"
                className="block text-xs font-medium text-slate-200"
              >
                Where do you feel stuck or AI-dependent right now?
              </label>
              <textarea
                id="confusion-note-input"
                rows={3}
                value={formState.confusionNote}
                onChange={(e) =>
                  setFormState((prev) => ({ ...prev, confusionNote: e.target.value }))
                }
                className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLaunching}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-sky-400 disabled:opacity-60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
          >
            <span>
              {isLaunching ? 'Launching Career Clarity OS...' : 'Transform Into Career Clarity OS'}
            </span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>
        </form>
      </div>
    </section>
  );
}
