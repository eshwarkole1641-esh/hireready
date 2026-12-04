import { FormEvent, useMemo, useState } from 'react';
import { Bot, CheckSquare, Square } from 'lucide-react';
import type {
  AgentCoachData,
  RoadmapData,
  RoadmapMilestone,
  StudentProfile,
} from '../types/career';
import { SkeletonLoader } from './SkeletonLoader';

interface RoadmapCoachModuleProps {
  profile: StudentProfile;
  roadmapData: RoadmapData | null;
  completedMilestoneIds: string[];
  coachData: AgentCoachData | null;
  isLoadingRoadmap: boolean;
  isLoadingCoach: boolean;
  onGenerateRoadmap: (input: {
    goal: string;
    currentSkills: string;
    weeklyHours: number;
  }) => Promise<void>;
  onToggleMilestone: (id: string) => void;
  onAskCoach: (input: {
    goal: string;
    completedMilestones: string[];
    nextMilestone: string;
    question: string;
  }) => Promise<void>;
}

const PHASES: RoadmapMilestone['phase'][] = [
  'Foundations (The Why)',
  'Production Skills (The How)',
  'Proof-of-Work (The Evidence)',
];

export function RoadmapCoachModule({
  profile,
  roadmapData,
  completedMilestoneIds,
  coachData,
  isLoadingRoadmap,
  isLoadingCoach,
  onGenerateRoadmap,
  onToggleMilestone,
  onAskCoach,
}: RoadmapCoachModuleProps) {
  const [goal, setGoal] = useState(profile.targetRole);
  const [currentSkills, setCurrentSkills] = useState(profile.coreStack);
  const [weeklyHours, setWeeklyHours] = useState(profile.weeklyHours);
  const [coachQuestion, setCoachQuestion] = useState(
    'How do I turn my next milestone into verifiable GitHub proof?',
  );

  const completedTitles = useMemo(() => {
    if (!roadmapData) return [];
    return roadmapData.milestones
      .filter((m) => completedMilestoneIds.includes(m.id))
      .map((m) => m.title);
  }, [roadmapData, completedMilestoneIds]);

  const nextMilestone = useMemo(() => {
    if (!roadmapData) return 'Define system foundations';
    const pending = roadmapData.milestones.find((m) => !completedMilestoneIds.includes(m.id));
    return pending?.title || 'Defend capstone project before Hiring Jury';
  }, [roadmapData, completedMilestoneIds]);

  const handleRoadmapSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onGenerateRoadmap({ goal, currentSkills, weeklyHours });
  };

  const handleCoachSubmit = async (e: FormEvent) => {
    e.preventDefault();
    await onAskCoach({
      goal,
      completedMilestones: completedTitles,
      nextMilestone,
      question: coachQuestion,
    });
  };

  return (
    <section aria-labelledby="roadmap-heading" className="space-y-6">
      <div className="rounded-2xl border border-violet-500/35 bg-[#111827] p-6">
        <p className="text-xs font-medium text-violet-300">
          Modules 02 &amp; 03 · Roadmap &amp; Learn/Upskill
        </p>
        <h2 id="roadmap-heading" className="mt-1 text-2xl font-bold text-white">
          Purpose-Driven Reverse Roadmap &amp; AI Career Agent
        </h2>
        <p className="mt-1 text-sm text-slate-300">
          Check off milestones as you verify them—your Career Agent sidebar adapts its tactical
          guidance dynamically.
        </p>

        <form onSubmit={handleRoadmapSubmit} className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-4">
          <div>
            <label htmlFor="roadmap-goal" className="block text-xs font-medium text-slate-200">
              Target Role
            </label>
            <input
              id="roadmap-goal"
              type="text"
              required
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-700/90 bg-[#090D16] px-3.5 py-2.5 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="roadmap-skills" className="block text-xs font-medium text-slate-200">
              Current Technical Baseline
            </label>
            <input
              id="roadmap-skills"
              type="text"
              required
              value={currentSkills}
              onChange={(e) => setCurrentSkills(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-700/90 bg-[#090D16] px-3.5 py-2.5 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            />
          </div>

          <div className="flex items-end gap-2">
            <div className="w-24 shrink-0">
              <label htmlFor="roadmap-hours" className="block text-xs font-medium text-slate-200">
                Hrs/Wk
              </label>
              <input
                id="roadmap-hours"
                type="number"
                min={2}
                max={80}
                value={weeklyHours}
                onChange={(e) => setWeeklyHours(Number(e.target.value) || 10)}
                className="mt-1.5 w-full rounded-lg border border-slate-700/90 bg-[#090D16] px-3 py-2.5 text-sm font-mono tabular-nums text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              />
            </div>
            <button
              type="submit"
              disabled={isLoadingRoadmap}
              className="flex-1 min-h-[42px] rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:from-violet-500 hover:to-indigo-500 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
            >
              {isLoadingRoadmap ? 'Building...' : 'Rebuild Roadmap'}
            </button>
          </div>
        </form>
      </div>

      {isLoadingRoadmap && (
        <SkeletonLoader
          label="Reverse-engineering production milestones from target role..."
          rows={4}
        />
      )}

      {!isLoadingRoadmap && !roadmapData && (
        <div className="rounded-xl border border-slate-800/90 bg-[#111827] p-8 text-center space-y-4">
          <p className="text-sm text-slate-300">
            Generate a purpose-driven reverse roadmap to map foundations, production skills, and
            proof-of-work milestones for <span className="font-semibold text-white">{goal}</span>.
          </p>
          <button
            type="button"
            onClick={() => void onGenerateRoadmap({ goal, currentSkills, weeklyHours })}
            className="inline-flex min-h-[40px] items-center justify-center rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2 text-xs font-semibold text-white hover:from-violet-500 hover:to-indigo-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
          >
            Generate Reverse Roadmap
          </button>
        </div>
      )}

      {!isLoadingRoadmap && roadmapData && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          <div className="lg:col-span-8 space-y-6">
            <div className="rounded-xl border border-slate-800/90 bg-[#111827] p-5">
              <p className="text-sm font-semibold text-white">{roadmapData.goalSummary}</p>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">
                {roadmapData.reverseStrategy}
              </p>
            </div>

            {PHASES.map((phase, phaseIdx) => {
              const phasePrefix = phase.split(' ')[0].toLowerCase();
              const matchedPrefixes = PHASES.map((p) => p.split(' ')[0].toLowerCase());
              const items = roadmapData.milestones.filter((m) => {
                const lower = m.phase.toLowerCase();
                if (m.phase === phase || lower.includes(phasePrefix)) {
                  return true;
                }
                const matchesAny = matchedPrefixes.some((p) => lower.includes(p));
                return !matchesAny && phaseIdx === PHASES.length - 1;
              });
              return (
                <div
                  key={phase}
                  className="rounded-xl border border-slate-800/90 bg-[#111827] p-5 space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <h3 className="text-base font-semibold text-white">{phase}</h3>
                    <span className="text-xs font-mono tabular-nums text-emerald-300">
                      {items.filter((i) => completedMilestoneIds.includes(i.id)).length}/
                      {items.length} complete
                    </span>
                  </div>

                  <div className="space-y-3">
                    {items.map((milestone) => {
                      const checked = completedMilestoneIds.includes(milestone.id);
                      return (
                        <div
                          key={milestone.id}
                          className={`rounded-lg border p-4 transition-colors ${
                            checked
                              ? 'border-emerald-400/45 bg-emerald-500/10'
                              : 'border-slate-800 bg-[#090D16]'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <button
                              type="button"
                              role="checkbox"
                              aria-checked={checked}
                              aria-label={`Mark milestone ${milestone.title} as ${
                                checked ? 'incomplete' : 'complete'
                              }`}
                              onClick={() => onToggleMilestone(milestone.id)}
                              className="mt-0.5 rounded text-cyan-400 hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                            >
                              {checked ? (
                                <CheckSquare
                                  className="h-5 w-5 text-emerald-400"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Square className="h-5 w-5 text-slate-500" aria-hidden="true" />
                              )}
                            </button>

                            <div className="flex-1 space-y-1.5">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <h4
                                  className={`text-sm font-semibold ${
                                    checked ? 'text-emerald-200 line-through' : 'text-white'
                                  }`}
                                >
                                  {milestone.title}
                                </h4>
                                <span className="text-xs font-mono tabular-nums text-amber-300">
                                  {milestone.estimatedHours}h est.
                                </span>
                              </div>
                              <p className="text-xs text-slate-300">{milestone.whyItMatters}</p>
                              <p className="text-xs text-cyan-300">
                                Evidence: {milestone.actionableDeliverable}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <aside
            aria-label="Context-Aware AI Career Agent"
            className="lg:col-span-4 rounded-2xl border border-violet-500/35 bg-[#111827] p-6 space-y-5 lg:sticky lg:top-6"
          >
            <div className="flex items-center gap-2.5 border-b border-slate-800 pb-4">
              <Bot className="h-5 w-5 text-cyan-400 shrink-0" aria-hidden="true" />
              <div>
                <h3 className="text-base font-semibold text-white">AI Career Agent</h3>
                <p className="text-xs text-slate-400">
                  Syncs with {completedMilestoneIds.length}/{roadmapData.milestones.length}{' '}
                  completed milestones
                </p>
              </div>
            </div>

            {isLoadingCoach ? (
              <p className="text-xs text-cyan-300" role="status" aria-live="polite">
                Recalibrating tactical advice for your milestone progress...
              </p>
            ) : coachData ? (
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-semibold text-emerald-300">
                    {coachData.statusHeadline}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                    {coachData.tacticalAdvice}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold text-slate-200">Verification Checklist</p>
                  <ul className="mt-2 space-y-1.5 text-xs text-slate-300 list-disc pl-4">
                    {coachData.verificationChecklist.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-lg border border-cyan-500/35 bg-cyan-400/10 p-3">
                  <p className="text-xs font-semibold text-cyan-300">Next 45-Minute Micro-Task</p>
                  <p className="mt-1 text-xs text-slate-200">{coachData.recommendedMicroTask}</p>
                </div>
              </div>
            ) : (
              <p className="text-xs leading-relaxed text-slate-400">
                Check off any milestone on the left or ask a tactical question below to receive
                context-aware engineering coaching.
              </p>
            )}

            <form onSubmit={handleCoachSubmit} className="space-y-3 border-t border-slate-800 pt-4">
              <label htmlFor="coach-question" className="block text-xs font-medium text-slate-200">
                Ask Career Agent about &ldquo;{nextMilestone}&rdquo;
              </label>
              <textarea
                id="coach-question"
                rows={2}
                value={coachQuestion}
                onChange={(e) => setCoachQuestion(e.target.value)}
                className="w-full rounded-lg border border-slate-700/90 bg-[#090D16] px-3 py-2 text-xs text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              />
              <button
                type="submit"
                disabled={isLoadingCoach}
                className="w-full rounded-lg border border-cyan-400/45 bg-[#090D16] px-4 py-2 text-xs font-semibold text-cyan-300 hover:bg-cyan-400 hover:text-slate-950 disabled:opacity-60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                {isLoadingCoach ? 'Updating Guidance...' : 'Get Tactical Coaching'}
              </button>
            </form>
          </aside>
        </div>
      )}
    </section>
  );
}
