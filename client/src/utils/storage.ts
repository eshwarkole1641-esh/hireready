import type {
  ApplicationEntry,
  DailySprintTask,
  SprintMode,
  StudentProfile,
} from '../types/career';

const PROFILE_STORAGE_KEY = 'hirereadyos_student_profile_v1';
const SPRINTS_STORAGE_KEY = 'hirereadyos_daily_sprints_v1';
const CRUNCH_SPRINTS_STORAGE_KEY = 'hirereadyos_crunch_sprints_v1';
const SPRINT_MODE_STORAGE_KEY = 'hirereadyos_sprint_mode_v1';
const APPLICATIONS_STORAGE_KEY = 'hirereadyos_applications_v1';

/** Computes a default placement target date 90 days ahead in YYYY-MM-DD format. */
export function getDefaultPlacementDeadline(): string {
  const target = new Date();
  target.setDate(target.getDate() + 90);
  return target.toISOString().slice(0, 10);
}

export const DEFAULT_STUDENT_PROFILE: StudentProfile = {
  fullName: 'Alex',
  avatarStyle: 'cobalt',
  degreeProgram: 'B.Tech Computer Science & Engineering',
  currentSemester: '6th Semester',
  collegeName: 'Engineering Institute',
  collegeTopic: 'Arrays & Sliding Window',
  targetRole: 'Backend Software Engineer',
  coreStack: 'TypeScript, Node.js, PostgreSQL, Redis, Docker, Git',
  weeklyHours: 14,
  dailySprintMinutes: 45,
  placementDeadline: getDefaultPlacementDeadline(),
  skills: [
    { name: 'TypeScript', level: 4 },
    { name: 'Node.js', level: 4 },
    { name: 'PostgreSQL', level: 3 },
    { name: 'Git & Linux', level: 3 },
    { name: 'Redis', level: 2 },
    { name: 'System Design', level: 2 },
  ],
  confusionNote:
    'I have solved 180 DSA questions and built a Netflix UI clone, but I want to prove I can design real production systems and defend my architecture.',
};

export const DEFAULT_DAILY_SPRINTS: DailySprintTask[] = [
  {
    id: 'sprint-1',
    title: 'Audit one GitHub repo README with benchmark & failure notes',
    durationMinutes: 45,
    category: 'Code Proof',
    done: false,
  },
  {
    id: 'sprint-2',
    title: 'Add Zod/unit tests to your core 20% custom business logic',
    durationMinutes: 45,
    category: 'System Design',
    done: false,
  },
  {
    id: 'sprint-3',
    title: 'Send 1 proof-backed cold DM to a startup engineer',
    durationMinutes: 30,
    category: 'Outreach',
    done: false,
  },
];

export const DEFAULT_CRUNCH_SPRINTS: DailySprintTask[] = [
  {
    id: 'crunch-1',
    title: 'Review 1 system design trade-off (Redis Lua atomicity vs DB row lock)',
    durationMinutes: 10,
    category: 'System Design',
    done: false,
  },
  {
    id: 'crunch-2',
    title: 'Refactor 1 leaky function or add 1 validation edge-case unit test',
    durationMinutes: 10,
    category: 'Code Proof',
    done: false,
  },
  {
    id: 'crunch-3',
    title: 'Send 1 tailored 4-line founder proof DM during lab break',
    durationMinutes: 5,
    category: 'Outreach',
    done: false,
  },
];

export const DEFAULT_APPLICATIONS: ApplicationEntry[] = [
  {
    id: 'app-1',
    company: 'Razorpay Systems Team',
    role: 'Backend Engineering Intern',
    tier: 'High-Growth Scaleup',
    stage: 'Applied',
    note: 'Attached Redis Sliding Window rate-limiter benchmark.',
    updatedAt: new Date().toISOString().slice(0, 10),
  },
  {
    id: 'app-2',
    company: 'CloudStack Early Stage',
    role: 'Founding Full-Stack Intern',
    tier: 'Startup',
    stage: 'OA / Task',
    note: '48-hr webhook retry queue take-home challenge.',
    updatedAt: new Date().toISOString().slice(0, 10),
  },
];

function safeReadStorage<T>(key: string, fallback: T): T {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return fallback;
    }
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteStorage(key: string, value: unknown): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // Ignore private-browsing or quota storage limits cleanly
  }
}

export function loadSavedProfile(): StudentProfile {
  const parsed = safeReadStorage<Partial<StudentProfile>>(PROFILE_STORAGE_KEY, {});
  return {
    ...DEFAULT_STUDENT_PROFILE,
    ...parsed,
    dailySprintMinutes:
      typeof parsed.dailySprintMinutes === 'number' && parsed.dailySprintMinutes > 0
        ? parsed.dailySprintMinutes
        : DEFAULT_STUDENT_PROFILE.dailySprintMinutes,
    placementDeadline: parsed.placementDeadline || DEFAULT_STUDENT_PROFILE.placementDeadline,
    skills:
      Array.isArray(parsed.skills) && parsed.skills.length > 0
        ? parsed.skills
        : DEFAULT_STUDENT_PROFILE.skills,
  };
}

export function persistProfile(profile: StudentProfile): void {
  safeWriteStorage(PROFILE_STORAGE_KEY, profile);
}

export function loadSavedSprintMode(): SprintMode {
  const saved = safeReadStorage<string>(SPRINT_MODE_STORAGE_KEY, 'regular');
  return saved === 'crunch' ? 'crunch' : 'regular';
}

export function persistSprintMode(mode: SprintMode): void {
  safeWriteStorage(SPRINT_MODE_STORAGE_KEY, mode);
}

export function loadSavedSprints(mode: SprintMode = 'regular'): DailySprintTask[] {
  const key = mode === 'crunch' ? CRUNCH_SPRINTS_STORAGE_KEY : SPRINTS_STORAGE_KEY;
  const fallback = mode === 'crunch' ? DEFAULT_CRUNCH_SPRINTS : DEFAULT_DAILY_SPRINTS;
  const saved = safeReadStorage<DailySprintTask[]>(key, []);
  return Array.isArray(saved) && saved.length > 0 ? saved : fallback;
}

export function persistSprints(tasks: DailySprintTask[], mode: SprintMode = 'regular'): void {
  const key = mode === 'crunch' ? CRUNCH_SPRINTS_STORAGE_KEY : SPRINTS_STORAGE_KEY;
  safeWriteStorage(key, tasks);
}

export function loadSavedApplications(): ApplicationEntry[] {
  const saved = safeReadStorage<ApplicationEntry[]>(APPLICATIONS_STORAGE_KEY, []);
  return Array.isArray(saved) && saved.length > 0 ? saved : DEFAULT_APPLICATIONS;
}

export function persistApplications(entries: ApplicationEntry[]): void {
  safeWriteStorage(APPLICATIONS_STORAGE_KEY, entries);
}
