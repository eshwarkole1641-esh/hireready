import { FormEvent, useState } from 'react';
import { Check, Plus, RotateCcw, Sparkles, X } from 'lucide-react';
import type { AvatarStyle, ProfileSkill, ReadinessSnapshot, StudentProfile } from '../types/career';
import { DEFAULT_STUDENT_PROFILE, getDefaultPlacementDeadline } from '../utils/storage';
import { StudentAvatar } from './StudentAvatar';

interface MyProfileModuleProps {
  profile: StudentProfile;
  skillStats: {
    total: number;
    readyCount: number;
    remainingCount: number;
    averageLevel: number;
  };
  readiness: ReadinessSnapshot;
  isGeneratingPlan: boolean;
  onSaveProfile: (nextProfile: StudentProfile) => void;
  onSaveAndGeneratePlan: (nextProfile: StudentProfile) => Promise<void>;
}

const AVATAR_CHOICES: Array<{ id: AvatarStyle; label: string }> = [
  { id: 'cobalt', label: 'Cyan' },
  { id: 'indigo', label: 'Indigo' },
  { id: 'emerald', label: 'Emerald' },
  { id: 'amber', label: 'Amber' },
];

const PERSONA_PRESETS: Array<{ label: string; profile: StudentProfile }> = [
  {
    label: 'Alex · AI/ML Engineer',
    profile: {
      fullName: 'Alex',
      avatarStyle: 'cobalt',
      degreeProgram: 'B.Tech Computer Science & Engineering',
      currentSemester: '4th Semester',
      collegeName: 'Engineering Institute',
      collegeTopic: 'Linear Algebra & Gradient Descent',
      targetRole: 'AI/ML Engineer',
      coreStack: 'Python, PyTorch, SQL, Scikit-Learn, FastAPI, Docker',
      weeklyHours: 14,
      dailySprintMinutes: 45,
      placementDeadline: getDefaultPlacementDeadline(),
      skills: [
        { name: 'Python', level: 4 },
        { name: 'SQL', level: 3 },
        { name: 'Scikit-Learn', level: 3 },
        { name: 'PyTorch', level: 3 },
        { name: 'FastAPI', level: 2 },
        { name: 'Docker', level: 2 },
      ],
      confusionNote:
        'I finished introductory ML notebooks, but I want to build production inference pipelines and defend latency/evaluation trade-offs.',
    },
  },
  {
    label: 'Aarav · Backend Systems',
    profile: DEFAULT_STUDENT_PROFILE,
  },
  {
    label: 'Diya · Full-Stack Product',
    profile: {
      fullName: 'Diya',
      avatarStyle: 'emerald',
      degreeProgram: 'B.Tech Information Technology',
      currentSemester: '7th Semester',
      collegeName: 'Engineering Institute',
      collegeTopic: 'React State & REST APIs',
      targetRole: 'Full-Stack Product Engineer',
      coreStack: 'React, TypeScript, Node.js, PostgreSQL, Tailwind, Playwright',
      weeklyHours: 16,
      dailySprintMinutes: 60,
      placementDeadline: getDefaultPlacementDeadline(),
      skills: [
        { name: 'React', level: 4 },
        { name: 'TypeScript', level: 4 },
        { name: 'Node.js', level: 3 },
        { name: 'PostgreSQL', level: 2 },
        { name: 'System Design', level: 2 },
      ],
      confusionNote:
        'I followed UI clone tutorials with AI autocomplete, yet I struggle to explain caching, race conditions, and schema trade-offs.',
    },
  },
];

const LEVEL_LABELS: Record<number, string> = {
  1: 'Beginner',
  2: 'Learning',
  3: 'Ready',
  4: 'Strong',
  5: 'Production',
};

export function MyProfileModule({
  profile,
  skillStats,
  readiness,
  isGeneratingPlan,
  onSaveProfile,
  onSaveAndGeneratePlan,
}: MyProfileModuleProps) {
  const [draft, setDraft] = useState<StudentProfile>(profile);
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillLevel, setNewSkillLevel] = useState(3);
  const [savedNotice, setSavedNotice] = useState(false);

  const triggerSavedBanner = () => {
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  const handleSaveOnly = (e: FormEvent) => {
    e.preventDefault();
    onSaveProfile(draft);
    triggerSavedBanner();
  };

  const handleAddSkill = () => {
    const trimmed = newSkillName.trim();
    if (!trimmed) return;
    if (draft.skills.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) {
      setNewSkillName('');
      return;
    }
    const updatedSkills: ProfileSkill[] = [
      ...draft.skills,
      { name: trimmed, level: newSkillLevel },
    ];
    const nextDraft: StudentProfile = {
      ...draft,
      skills: updatedSkills,
      coreStack: updatedSkills.map((s) => s.name).join(', '),
    };
    setDraft(nextDraft);
    onSaveProfile(nextDraft);
    setNewSkillName('');
    triggerSavedBanner();
  };

  const handleSkillLevelChange = (skillName: string, level: number) => {
    const updatedSkills = draft.skills.map((s) => (s.name === skillName ? { ...s, level } : s));
    const nextDraft = { ...draft, skills: updatedSkills };
    setDraft(nextDraft);
    onSaveProfile(nextDraft);
  };

  const handleRemoveSkill = (skillName: string) => {
    const updatedSkills = draft.skills.filter((s) => s.name !== skillName);
    const nextDraft: StudentProfile = {
      ...draft,
      skills: updatedSkills,
      coreStack: updatedSkills.map((s) => s.name).join(', '),
    };
    setDraft(nextDraft);
    onSaveProfile(nextDraft);
  };

  const handleApplyPreset = (presetProfile: StudentProfile) => {
    setDraft(presetProfile);
    onSaveProfile(presetProfile);
    triggerSavedBanner();
  };

  const draftReadyCount = draft.skills.filter((s) => s.level >= 3).length;
  const draftAvg =
    draft.skills.length > 0
      ? (draft.skills.reduce((acc, s) => acc + s.level, 0) / draft.skills.length).toFixed(1)
      : '0.0';

  return (
    <section aria-labelledby="profile-heading" className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-4 space-y-5">
          <div className="rounded-2xl border border-violet-500/35 bg-[#111827] p-6 space-y-5">
            <div className="flex items-center gap-4">
              <StudentAvatar name={draft.fullName} style={draft.avatarStyle} size="lg" />
              <div className="min-w-0">
                <h2 id="profile-heading" className="text-xl font-bold text-white truncate">
                  {draft.fullName || 'Student'}
                </h2>
                <p className="text-xs text-cyan-300 truncate">{draft.targetRole}</p>
                <p className="mt-0.5 text-xs text-slate-400 truncate">
                  {draft.currentSemester} · {draft.degreeProgram}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 border-t border-slate-800 pt-4 text-xs">
              <div>
                <p className="text-slate-400">Readiness</p>
                <p className="mt-0.5 text-base font-bold font-mono tabular-nums text-white">
                  {readiness.score}%
                </p>
              </div>
              <div>
                <p className="text-slate-400">Skills Ready</p>
                <p className="mt-0.5 text-base font-bold font-mono tabular-nums text-emerald-300">
                  {skillStats.readyCount}/{skillStats.total}
                </p>
              </div>
              <div>
                <p className="text-slate-400">Sprint Goal</p>
                <p className="mt-0.5 text-base font-bold font-mono tabular-nums text-amber-300">
                  {draft.dailySprintMinutes}m/d
                </p>
              </div>
            </div>

            <div className="border-t border-slate-800 pt-4 space-y-2">
              <p className="text-xs font-medium text-slate-300">Avatar Theme</p>
              <div className="grid grid-cols-4 gap-2">
                {AVATAR_CHOICES.map((choice) => (
                  <button
                    key={choice.id}
                    type="button"
                    onClick={() => {
                      const next = { ...draft, avatarStyle: choice.id };
                      setDraft(next);
                      onSaveProfile(next);
                    }}
                    className={`min-h-[36px] rounded-lg border text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                      draft.avatarStyle === choice.id
                        ? 'border-violet-400 bg-violet-500/20 text-white'
                        : 'border-slate-800 bg-[#090D16] text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    {choice.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800/90 bg-[#111827] p-6 space-y-3">
            <h3 className="text-sm font-semibold text-white">Quick Switch Profile Presets</h3>
            <p className="text-xs text-slate-400">
              Free to explore any career track in one click—saved automatically on your device.
            </p>
            <div className="space-y-2 pt-1">
              {PERSONA_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => handleApplyPreset(preset.profile)}
                  className="flex w-full min-h-[40px] items-center justify-between rounded-lg border border-slate-800 bg-[#090D16] px-3.5 py-2 text-left text-xs font-medium text-slate-200 hover:border-violet-400/60 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                >
                  <span>{preset.label}</span>
                  <span className="text-cyan-300">Apply</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 space-y-6">
          <form
            onSubmit={handleSaveOnly}
            className="rounded-2xl border border-slate-800/90 bg-[#111827] p-6 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white">
                  Student Identity, Placement Target &amp; Career Goal
                </h3>
                <p className="text-xs text-slate-400">
                  Personalizes your Dashboard countdown, Code Audit, Outreach Studio, and Hiring
                  Jury.
                </p>
              </div>
              {savedNotice && (
                <span
                  role="status"
                  aria-live="polite"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300"
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Saved locally</span>
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="profile-name" className="block text-xs font-medium text-slate-200">
                  Display Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  required
                  value={draft.fullName}
                  onChange={(e) => setDraft((prev) => ({ ...prev, fullName: e.target.value }))}
                  className="mt-1.5 w-full rounded-lg border border-slate-700/80 bg-[#090D16] px-3.5 py-2.5 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                />
              </div>

              <div>
                <label htmlFor="profile-role" className="block text-xs font-medium text-slate-200">
                  Target Engineering Career
                </label>
                <input
                  id="profile-role"
                  type="text"
                  required
                  value={draft.targetRole}
                  onChange={(e) => setDraft((prev) => ({ ...prev, targetRole: e.target.value }))}
                  className="mt-1.5 w-full rounded-lg border border-slate-700/80 bg-[#090D16] px-3.5 py-2.5 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-semester"
                  className="block text-xs font-medium text-slate-200"
                >
                  Current Year / Semester
                </label>
                <input
                  id="profile-semester"
                  type="text"
                  required
                  value={draft.currentSemester}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, currentSemester: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-700/80 bg-[#090D16] px-3.5 py-2.5 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-degree"
                  className="block text-xs font-medium text-slate-200"
                >
                  Degree &amp; Branch
                </label>
                <input
                  id="profile-degree"
                  type="text"
                  required
                  value={draft.degreeProgram}
                  onChange={(e) => setDraft((prev) => ({ ...prev, degreeProgram: e.target.value }))}
                  className="mt-1.5 w-full rounded-lg border border-slate-700/80 bg-[#090D16] px-3.5 py-2.5 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                />
              </div>

              <div>
                <label htmlFor="profile-topic" className="block text-xs font-medium text-slate-200">
                  Current College Subject / Topic
                </label>
                <input
                  id="profile-topic"
                  type="text"
                  required
                  value={draft.collegeTopic}
                  onChange={(e) => setDraft((prev) => ({ ...prev, collegeTopic: e.target.value }))}
                  className="mt-1.5 w-full rounded-lg border border-slate-700/80 bg-[#090D16] px-3.5 py-2.5 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                />
              </div>

              <div>
                <label htmlFor="profile-hours" className="block text-xs font-medium text-slate-200">
                  Weekly Study Commitment ({(draft.weeklyHours / 7).toFixed(1)} hrs/day)
                </label>
                <input
                  id="profile-hours"
                  type="number"
                  min={2}
                  max={80}
                  required
                  value={draft.weeklyHours}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      weeklyHours: Math.min(80, Math.max(2, Number(e.target.value) || 10)),
                    }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-700/80 bg-[#090D16] px-3.5 py-2.5 text-sm font-mono tabular-nums text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-deadline"
                  className="block text-xs font-medium text-slate-200"
                >
                  Placement / Internship Target Date
                </label>
                <input
                  id="profile-deadline"
                  type="date"
                  value={draft.placementDeadline}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, placementDeadline: e.target.value }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-700/80 bg-[#090D16] px-3.5 py-2.5 text-sm font-mono text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-sprint"
                  className="block text-xs font-medium text-slate-200"
                >
                  Daily Execution Sprint (mins/day)
                </label>
                <input
                  id="profile-sprint"
                  type="number"
                  min={15}
                  max={180}
                  step={15}
                  value={draft.dailySprintMinutes}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      dailySprintMinutes: Math.min(180, Math.max(15, Number(e.target.value) || 45)),
                    }))
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-700/80 bg-[#090D16] px-3.5 py-2.5 text-sm font-mono tabular-nums text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                />
              </div>
            </div>

            <div>
              <label htmlFor="profile-note" className="block text-xs font-medium text-slate-200">
                Career Focus or Bottleneck Note
              </label>
              <textarea
                id="profile-note"
                rows={2}
                value={draft.confusionNote}
                onChange={(e) => setDraft((prev) => ({ ...prev, confusionNote: e.target.value }))}
                className="mt-1.5 w-full rounded-lg border border-slate-700/80 bg-[#090D16] px-3.5 py-2.5 text-sm text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-700 bg-[#090D16] px-4 py-2 text-xs font-semibold text-slate-100 hover:border-cyan-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                <span>Save Profile</span>
              </button>

              <button
                type="button"
                disabled={isGeneratingPlan}
                onClick={() => void onSaveAndGeneratePlan(draft)}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-gradient-to-r from-cyan-400 to-emerald-400 px-5 py-2 text-xs font-semibold text-slate-950 hover:from-cyan-300 hover:to-emerald-300 disabled:opacity-60 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {isGeneratingPlan ? 'Syncing AI Plan...' : 'Save & Generate AI Career Plan'}
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleApplyPreset(DEFAULT_STUDENT_PROFILE)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-400 hover:text-slate-200 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Default</span>
              </button>
            </div>
          </form>

          <div className="rounded-2xl border border-slate-800/90 bg-[#111827] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white">Skill Proficiency Tracker</h3>
                <p className="text-xs text-slate-400">
                  Rate each skill 1–5. Skills at 3+ count toward Ready status on your Dashboard.
                </p>
              </div>
              <p className="text-xs font-mono tabular-nums text-emerald-300">
                {draftReadyCount} ready · {Math.max(0, draft.skills.length - draftReadyCount)}{' '}
                remaining · Avg {draftAvg}/5
              </p>
            </div>

            <div className="space-y-2.5">
              {draft.skills.map((skill) => (
                <div
                  key={skill.name}
                  className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-[#090D16] px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-medium text-slate-100">{skill.name}</span>
                    <span className="text-xs font-mono text-slate-400">
                      {skill.level}/5 · {LEVEL_LABELS[skill.level] || 'Rated'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <div
                      className="flex items-center gap-1"
                      role="group"
                      aria-label={`Proficiency level for ${skill.name}`}
                    >
                      {[1, 2, 3, 4, 5].map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => handleSkillLevelChange(skill.name, lvl)}
                          aria-pressed={skill.level === lvl}
                          className={`h-8 w-8 rounded-md text-xs font-mono font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
                            lvl <= skill.level
                              ? skill.level >= 3
                                ? 'bg-emerald-400 text-slate-950'
                                : 'bg-cyan-400 text-slate-950'
                              : 'bg-slate-900 text-slate-500 border border-slate-800 hover:text-slate-200'
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill.name)}
                      aria-label={`Remove skill ${skill.name}`}
                      className="ml-2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-rose-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-3 border-t border-slate-800 pt-4 sm:flex-row sm:items-center">
              <div className="flex-1">
                <label htmlFor="add-skill-name" className="sr-only">
                  Add a technical skill
                </label>
                <input
                  id="add-skill-name"
                  type="text"
                  value={newSkillName}
                  onChange={(e) => setNewSkillName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSkill();
                    }
                  }}
                  placeholder="Add a skill (e.g., Kafka, Kubernetes, GraphQL)..."
                  className="w-full rounded-lg border border-slate-700/80 bg-[#090D16] px-3.5 py-2 text-sm text-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                />
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <label htmlFor="add-skill-level" className="text-xs text-slate-400">
                  Level
                </label>
                <select
                  id="add-skill-level"
                  value={newSkillLevel}
                  onChange={(e) => setNewSkillLevel(Number(e.target.value))}
                  className="rounded-lg border border-slate-700/80 bg-[#090D16] px-3 py-2 text-xs font-mono text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                >
                  {[1, 2, 3, 4, 5].map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}/5 ({LEVEL_LABELS[lvl]})
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={handleAddSkill}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-700 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
                >
                  <Plus className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                  <span>Add Skill</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
