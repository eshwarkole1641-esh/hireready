import { FormEvent, useState } from 'react';
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  Code2,
  Compass,
  Flame,
  Plus,
  Square,
  Trash2,
} from 'lucide-react';
import type {
  ApplicationEntry,
  CodeAuditData,
  DailySprintTask,
  EcosystemBlockProgress,
  ReadinessSnapshot,
  RoadmapData,
  SprintMode,
  StudentProfile,
  WorkspaceTab,
} from '../types/career';
import { StudentAvatar } from './StudentAvatar';

interface DashboardOverviewProps {
  profile: StudentProfile;
  skillStats: {
    total: number;
    readyCount: number;
    remainingCount: number;
    averageLevel: number;
  };
  readiness: ReadinessSnapshot;
  roadmapData: RoadmapData | null;
  codeAuditData: CodeAuditData | null;
  sprintMode: SprintMode;
  dailySprints: DailySprintTask[];
  applications: ApplicationEntry[];
  completedMilestoneIds: string[];
  ecosystemBlocks: EcosystemBlockProgress[];
  isLaunchingPlan: boolean;
  onSelectTab: (tab: WorkspaceTab) => void;
  onLaunchPlan: (profile: StudentProfile) => Promise<void>;
  onChangeSprintMode: (mode: SprintMode) => void;
  onToggleSprint: (id: string) => void;
  onAddSprint: (task: {
    title: string;
    durationMinutes: number;
    category: DailySprintTask['category'];
  }) => void;
  onRemoveSprint: (id: string) => void;
}

function daysUntilDate(isoDate: string): number {
  const target = new Date(isoDate);
  if (Number.isNaN(target.getTime())) return 90;
  const now = new Date();
  const diffMs = target.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

export function DashboardOverview({
  profile,
  skillStats,
  readiness,
  roadmapData,
  codeAuditData,
  sprintMode,
  dailySprints,
  applications,
  completedMilestoneIds,
  ecosystemBlocks,
  isLaunchingPlan,
  onSelectTab,
  onLaunchPlan,
  onChangeSprintMode,
  onToggleSprint,
  onAddSprint,
  onRemoveSprint,
}: DashboardOverviewProps) {
  const [showHowCalculated, setShowHowCalculated] = useState(false);
  const [newSprintTitle, setNewSprintTitle] = useState('');

  const isCrunch = sprintMode === 'crunch';
  const dailyHours = Math.max(0.5, Number((profile.weeklyHours / 7).toFixed(1)));
  const totalMilestones = roadmapData?.milestones.length ?? 0;
  const completedMilestones = completedMilestoneIds.length;
  const roadmapPct =
    totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;
  const daysLeft = daysUntilDate(profile.placementDeadline);
  const sprintDoneCount = dailySprints.filter((t) => t.done).length;
  const sprintDoneMinutes = dailySprints.reduce(
    (acc, t) => acc + (t.done ? t.durationMinutes : 0),
    0,
  );
  const sprintTargetMinutes = dailySprints.reduce((acc, t) => acc + t.durationMinutes, 0);

  const journeyStages: Array<{
    step: string;
    label: string;
    sub: string;
    tab: WorkspaceTab;
    done: boolean;
    cardStyle: string;
    stepColor: string;
    statusDotText: string;
  }> = [
    {
      step: '01',
      label: 'Discover',
      sub: ecosystemBlocks[0]?.completed ? 'Production fit mapped' : 'Analyze fit',
      tab: 'discover',
      done: Boolean(ecosystemBlocks[0]?.completed),
      cardStyle:
        'border-cyan-500/40 bg-[#090D16]/90 hover:border-cyan-400 hover:bg-[#161E31] hover:shadow-[0_10px_26px_-12px_rgba(6,182,212,0.55)]',
      stepColor: 'text-cyan-300',
      statusDotText: 'text-cyan-400',
    },
    {
      step: '02',
      label: 'Plan',
      sub: totalMilestones > 0 ? `${totalMilestones} milestones` : 'Build roadmap',
      tab: 'roadmap',
      done: totalMilestones > 0,
      cardStyle:
        'border-violet-500/40 bg-[#090D16]/90 hover:border-violet-400 hover:bg-[#161E31] hover:shadow-[0_10px_26px_-12px_rgba(139,92,246,0.55)]',
      stepColor: 'text-violet-300',
      statusDotText: 'text-violet-400',
    },
    {
      step: '03',
      label: 'Code Proof',
      sub: codeAuditData ? `${codeAuditData.overallScore}/100 audited` : 'Audit GitHub repo',
      tab: 'codeAudit',
      done: Boolean(codeAuditData),
      cardStyle:
        'border-blue-500/40 bg-[#090D16]/90 hover:border-blue-400 hover:bg-[#161E31] hover:shadow-[0_10px_26px_-12px_rgba(59,130,246,0.55)]',
      stepColor: 'text-blue-300',
      statusDotText: 'text-blue-400',
    },
    {
      step: '04',
      label: 'Build',
      sub: ecosystemBlocks[3]?.completed ? 'Specs ready' : 'Design projects',
      tab: 'projects',
      done: Boolean(ecosystemBlocks[3]?.completed),
      cardStyle:
        'border-amber-500/40 bg-[#090D16]/90 hover:border-amber-400 hover:bg-[#161E31] hover:shadow-[0_10px_26px_-12px_rgba(245,158,11,0.55)]',
      stepColor: 'text-amber-300',
      statusDotText: 'text-amber-400',
    },
    {
      step: '05',
      label: 'Outreach',
      sub: `${applications.length} apps · CGPA bypass`,
      tab: 'outreach',
      done: Boolean(ecosystemBlocks[6]?.completed),
      cardStyle:
        'border-rose-500/40 bg-[#090D16]/90 hover:border-rose-400 hover:bg-[#161E31] hover:shadow-[0_10px_26px_-12px_rgba(244,63,94,0.55)]',
      stepColor: 'text-rose-300',
      statusDotText: 'text-rose-400',
    },
    {
      step: '06',
      label: 'Defend',
      sub: ecosystemBlocks[5]?.completed ? ecosystemBlocks[5].summary : `${readiness.score}% ready`,
      tab: 'jury',
      done: Boolean(ecosystemBlocks[5]?.completed),
      cardStyle:
        'border-emerald-500/40 bg-[#090D16]/90 hover:border-emerald-400 hover:bg-[#161E31] hover:shadow-[0_10px_26px_-12px_rgba(16,185,129,0.55)]',
      stepColor: 'text-emerald-300',
      statusDotText: 'text-emerald-400',
    },
  ];

  const getNextMove = (): {
    title: string;
    detail: string;
    ctaLabel: string;
    eta: string;
    action: () => void;
  } => {
    if (!roadmapData) {
      return {
        title: `Generate your personalized ${profile.targetRole} learning roadmap`,
        detail: `Translates "${profile.collegeTopic}" into production systems and builds a 3-phase proof-of-work roadmap.`,
        ctaLabel: isLaunchingPlan ? 'Generating AI Plan...' : 'Generate My Career Plan',
        eta: '15 sec · Free AI synthesis',
        action: () => {
          void onLaunchPlan(profile);
        },
      };
    }
    if (!codeAuditData) {
      return {
        title: 'Audit a GitHub repo for Code Quality & Security',
        detail:
          'Verify your real implementation against hiring-panel engineering standards and copy refactor patches.',
        ctaLabel: 'Open Code Proof Lab',
        eta: '3 mins',
        action: () => onSelectTab('codeAudit'),
      };
    }
    if (completedMilestones === 0) {
      return {
        title: 'Verify your first roadmap milestone with AI Career Agent',
        detail: `Check off "${roadmapData.milestones[0]?.title || 'Milestone 1'}" to unlock tailored staff-engineer coaching.`,
        ctaLabel: 'Open My Roadmap',
        eta: '5 mins',
        action: () => onSelectTab('roadmap'),
      };
    }
    if (!ecosystemBlocks[4]?.completed) {
      return {
        title: 'Run Resume Surgery for metric-driven redline diffs',
        detail: `Upgrade weak college project bullets into screening-ready ${profile.targetRole} evidence.`,
        ctaLabel: 'Open Skill & Resume Lab',
        eta: '5 mins',
        action: () => onSelectTab('resume'),
      };
    }
    if (!ecosystemBlocks[5]?.completed) {
      return {
        title: 'Defend your 20% original code before the Hiring Jury',
        detail:
          'Face 5 adversarial questions under an optional 90-second timer on concurrency, database trade-offs, and security.',
        ctaLabel: 'Enter Hiring Jury',
        eta: '10 mins',
        action: () => onSelectTab('jury'),
      };
    }
    return {
      title: 'Run your Low-CGPA Off-Campus Bypass & track applications',
      detail: `Use your ${readiness.score}% readiness verdict to ship a mini-PR and send a 4-line founder DM.`,
      ctaLabel: 'Open Outreach Studio',
      eta: '5 mins',
      action: () => onSelectTab('outreach'),
    };
  };

  const handleSprintSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newSprintTitle.trim()) return;
    onAddSprint({
      title: newSprintTitle.trim(),
      durationMinutes: isCrunch ? 10 : 20,
      category: isCrunch ? 'System Design' : 'Code Proof',
    });
    setNewSprintTitle('');
  };

  const nextMove = getNextMove();
  const codeSkillPct = codeAuditData
    ? Math.max(4, codeAuditData.metrics.codeQuality)
    : skillStats.total > 0
      ? Math.max(8, Math.round((skillStats.readyCount / skillStats.total) * 100))
      : 8;

  return (
    <section aria-labelledby="dashboard-welcome-heading" className="space-y-6">
      <div className="rounded-2xl border border-violet-500/35 bg-gradient-to-br from-[#111827] via-[#171E38] to-[#0B1221] p-6 sm:p-7 space-y-7 shadow-[0_16px_44px_-24px_rgba(139,92,246,0.5)]">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4 min-w-0">
            <StudentAvatar name={profile.fullName} style={profile.avatarStyle} size="lg" />
            <div className="min-w-0 space-y-1">
              <p className="text-xs text-slate-300">
                <span>{profile.currentSemester}</span>
                <span aria-hidden="true"> · </span>
                <span>{profile.degreeProgram}</span>
                <span aria-hidden="true"> · </span>
                <span className="font-mono text-cyan-300">{dailyHours} hrs/day</span>
              </p>
              <h1
                id="dashboard-welcome-heading"
                className="text-2xl font-bold tracking-tight text-white sm:text-3xl"
              >
                Welcome back, {profile.fullName}
              </h1>
              <p className="text-sm text-slate-300">
                Target Career:{' '}
                <strong className="font-semibold text-white">{profile.targetRole}</strong>
                <span aria-hidden="true" className="text-slate-600">
                  {' '}
                  ·{' '}
                </span>
                <span className="font-mono text-xs text-amber-300">
                  {daysLeft} days to placement target
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onSelectTab('codeAudit')}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-blue-500/45 bg-[#090D16] px-4 py-2 text-xs font-semibold text-slate-100 hover:border-blue-400 hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
            >
              <Code2 className="h-3.5 w-3.5 text-blue-400 shrink-0" aria-hidden="true" />
              <span>Audit GitHub Code</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('discover')}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-emerald-500/45 bg-[#090D16] px-4 py-2 text-xs font-semibold text-slate-100 hover:border-emerald-400 hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
            >
              <Compass className="h-3.5 w-3.5 text-emerald-400 shrink-0" aria-hidden="true" />
              <span>Discover Careers</span>
            </button>

            <button
              type="button"
              onClick={() => onSelectTab('roadmap')}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-gradient-to-r from-cyan-400 to-emerald-400 px-4 py-2 text-xs font-semibold text-slate-950 hover:from-cyan-300 hover:to-emerald-300 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
            >
              <span>View Roadmap</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 border-t border-slate-800/80 pt-6 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-slate-300">Industry Readiness</p>
              <button
                type="button"
                aria-expanded={showHowCalculated}
                onClick={() => setShowHowCalculated((prev) => !prev)}
                className="inline-flex items-center gap-1 text-xs text-cyan-300 hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded"
              >
                <span>How calculated</span>
                {showHowCalculated ? (
                  <ChevronUp className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-3 w-3" aria-hidden="true" />
                )}
              </button>
            </div>
            <div className="flex items-baseline gap-2.5">
              <span className="text-3xl font-bold font-mono tabular-nums text-white">
                {readiness.score}%
              </span>
              <span className="text-xs font-semibold text-emerald-300">{readiness.tier}</span>
            </div>
            <div
              className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800/90"
              role="progressbar"
              aria-valuenow={readiness.score}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Industry Readiness Score"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-teal-300 transition-all duration-300"
                style={{ width: `${Math.max(4, readiness.score)}%` }}
              />
            </div>
            {showHowCalculated && (
              <p className="text-xs font-mono text-slate-300">
                Roadmap {readiness.breakdown.roadmapPoints}/45 · Jury{' '}
                {readiness.breakdown.juryPoints}/35 · Modules {readiness.breakdown.coveragePoints}
                /20
              </p>
            )}
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-slate-300">Code Quality &amp; Skills</p>
              <button
                type="button"
                onClick={() => onSelectTab(codeAuditData ? 'codeAudit' : 'profile')}
                className="text-xs text-blue-300 hover:text-blue-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 rounded"
              >
                {codeAuditData ? 'View audit' : 'Edit skills'}
              </button>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold font-mono tabular-nums text-white">
                {codeAuditData ? `${codeAuditData.metrics.codeQuality}` : skillStats.readyCount}
              </span>
              <span className="text-xs text-slate-300">
                {codeAuditData
                  ? `/100 repo quality · ${skillStats.readyCount} skills ready`
                  : `ready · ${skillStats.remainingCount} remaining`}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800/90">
              <div
                className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-400 to-violet-400 transition-all duration-300"
                style={{ width: `${codeSkillPct}%` }}
              />
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-medium text-slate-300">Roadmap Progress</p>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold font-mono tabular-nums text-white">
                {roadmapPct}%
              </span>
              <span className="text-xs font-mono text-violet-300">
                {completedMilestones}/{totalMilestones} tasks
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-800/90">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-400 via-fuchsia-400 to-amber-300 transition-all duration-300"
                style={{ width: `${Math.max(4, roadmapPct)}%` }}
              />
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-slate-300">Placement Countdown</p>
              <button
                type="button"
                onClick={() => onSelectTab('outreach')}
                className="text-xs text-amber-300 hover:text-amber-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded"
              >
                {applications.length} apps
              </button>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold font-mono tabular-nums text-amber-300">
                {daysLeft}d
              </span>
              <span className="text-xs text-slate-300">
                left · {isCrunch ? '25m crunch mode' : `${profile.dailySprintMinutes}m/day sprint`}
              </span>
            </div>
            <p className="text-xs font-mono text-slate-300">
              {completedModulesCountText(ecosystemBlocks)} ecosystem modules verified
            </p>
          </div>
        </div>

        <div className="space-y-3 border-t border-slate-800/80 pt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-100">
              HireReadyOS Proof-of-Work Journey
            </h2>
            <span className="text-xs text-slate-400">Select any stage to open workspace</span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {journeyStages.map((stage) => (
              <button
                key={stage.step}
                type="button"
                onClick={() => onSelectTab(stage.tab)}
                className={`group rounded-xl border p-3.5 text-left transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${stage.cardStyle}`}
              >
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className={`font-semibold ${stage.stepColor}`}>{stage.step}</span>
                  {stage.done ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  ) : (
                    <span className={`text-[11px] font-sans font-medium ${stage.statusDotText}`}>
                      Open
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm font-semibold text-slate-100 group-hover:text-white">
                  {stage.label}
                </p>
                <p className="mt-0.5 text-xs text-slate-300 truncate">{stage.sub}</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-2xl border border-violet-500/40 bg-[#111827] p-6 flex flex-col justify-between gap-5 shadow-[0_10px_30px_-18px_rgba(139,92,246,0.45)]">
          <div className="space-y-2">
            <p className="text-xs font-medium text-violet-300">
              Your Next Best Move · {nextMove.eta}
            </p>
            <h2 className="text-xl font-bold text-white">{nextMove.title}</h2>
            <p className="text-sm leading-relaxed text-slate-300">{nextMove.detail}</p>
          </div>

          <button
            type="button"
            disabled={isLaunchingPlan}
            onClick={nextMove.action}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:from-violet-500 hover:to-indigo-500 disabled:opacity-60 transition-all whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
          >
            <span>{nextMove.ctaLabel}</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>
        </div>

        <div
          className={`lg:col-span-7 rounded-2xl border bg-[#111827] p-6 space-y-4 transition-colors ${
            isCrunch ? 'border-amber-500/45' : 'border-cyan-500/35'
          }`}
        >
          <div className="flex flex-col gap-3 border-b border-slate-800 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                {isCrunch ? (
                  <Flame className="h-4 w-4 text-amber-300 shrink-0" aria-hidden="true" />
                ) : (
                  <CalendarClock className="h-4 w-4 text-cyan-300 shrink-0" aria-hidden="true" />
                )}
                <h2 className="text-base font-bold text-white">
                  {isCrunch
                    ? 'Exam / Lab Crunch (25m Micro-Sprint)'
                    : "Today's Execution Sprint (2h/day)"}
                </h2>
              </div>
              <p className="text-xs font-mono tabular-nums text-emerald-300">
                {sprintDoneCount}/{dailySprints.length} done · {sprintDoneMinutes}/
                {sprintTargetMinutes}m logged
              </p>
            </div>

            <div
              role="group"
              aria-label="Semester sprint cadence mode"
              className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-800 bg-[#090D16] p-1 shrink-0"
            >
              <button
                type="button"
                aria-pressed={!isCrunch}
                onClick={() => onChangeSprintMode('regular')}
                className={`min-h-[34px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                  !isCrunch ? 'bg-cyan-400 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                Regular Week (2h/day)
              </button>
              <button
                type="button"
                aria-pressed={isCrunch}
                onClick={() => onChangeSprintMode('crunch')}
                className={`min-h-[34px] rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                  isCrunch ? 'bg-amber-400 text-slate-950' : 'text-slate-300 hover:text-white'
                }`}
              >
                Exam / Lab Crunch (25m Micro-Sprint)
              </button>
            </div>
          </div>

          <p className="text-xs text-slate-300">
            {isCrunch
              ? 'Crunch Mode active: separate 10–15 minute high-retention micro-tasks so 75% attendance labs and semester exams never break your streak.'
              : 'Regular Week active: deep proof-of-work blocks focused on GitHub audits, tests, and system outreach.'}
          </p>

          <div className="space-y-2">
            {dailySprints.map((task) => (
              <div
                key={task.id}
                className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition-colors ${
                  task.done
                    ? 'border-emerald-500/45 bg-emerald-500/10'
                    : 'border-slate-800 bg-[#090D16]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={task.done}
                    aria-label={`Toggle sprint task ${task.title}`}
                    onClick={() => onToggleSprint(task.id)}
                    className="rounded text-cyan-400 hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 shrink-0"
                  >
                    {task.done ? (
                      <CheckSquare className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                    ) : (
                      <Square className="h-4 w-4 text-slate-500" aria-hidden="true" />
                    )}
                  </button>
                  <div className="min-w-0">
                    <p
                      className={`text-xs font-medium truncate ${
                        task.done ? 'text-emerald-200 line-through' : 'text-slate-100'
                      }`}
                    >
                      {task.title}
                    </p>
                    <p className="text-xs font-mono text-slate-400">
                      {task.category} · {task.durationMinutes}m
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onRemoveSprint(task.id)}
                  aria-label={`Remove sprint task ${task.title}`}
                  className="rounded p-1 text-slate-400 hover:text-rose-300 shrink-0"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={handleSprintSubmit} className="flex gap-2 pt-1">
            <label htmlFor="new-sprint-task" className="sr-only">
              {isCrunch
                ? 'Add a 10-minute crunch micro-sprint task'
                : 'Add a focused execution sprint task'}
            </label>
            <input
              id="new-sprint-task"
              type="text"
              value={newSprintTitle}
              onChange={(e) => setNewSprintTitle(e.target.value)}
              placeholder={
                isCrunch
                  ? 'Add 10m micro-task (e.g., Review 1 SQL B-Tree index trade-off)...'
                  : "Add today's focused proof task (e.g., Write Vitest race tests for auth)..."
              }
              className="flex-1 rounded-lg border border-slate-700/90 bg-[#090D16] px-3 py-2 text-xs text-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-700 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <Plus className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
              <span>Add Task</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

function completedModulesCountText(blocks: EcosystemBlockProgress[]): string {
  const count = blocks.filter((b) => b.completed).length;
  return `${count}/8`;
}
