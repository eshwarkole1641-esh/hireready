import { useCallback, useMemo, useRef, useState } from 'react';
import type {
  AgentCoachData,
  ApplicationEntry,
  ApplicationStage,
  CodeAuditData,
  DailySprintTask,
  DiscoverData,
  EcosystemBlockProgress,
  JuryEvaluationData,
  JuryStartData,
  OpportunitiesData,
  OutreachData,
  ProjectsData,
  ReadinessSnapshot,
  ResumeSurgeryData,
  RoadmapData,
  SprintMode,
  StudentProfile,
  WorkspaceTab,
} from '../types/career';
import { ApiEnvelope, parseEnvelope, postJson } from '../utils/apiClient';
import { computeClientReadiness } from '../utils/readiness';
import {
  loadSavedApplications,
  loadSavedProfile,
  loadSavedSprintMode,
  loadSavedSprints,
  persistApplications,
  persistProfile,
  persistSprintMode,
  persistSprints,
} from '../utils/storage';

export { DEFAULT_STUDENT_PROFILE } from '../utils/storage';

export function useCareerOS() {
  const [hasOnboarded, setHasOnboarded] = useState(true);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');
  const [profile, setProfile] = useState<StudentProfile>(() => loadSavedProfile());
  const [sprintMode, setSprintModeState] = useState<SprintMode>(() => loadSavedSprintMode());
  const [regularSprints, setRegularSprints] = useState<DailySprintTask[]>(() =>
    loadSavedSprints('regular'),
  );
  const [crunchSprints, setCrunchSprints] = useState<DailySprintTask[]>(() =>
    loadSavedSprints('crunch'),
  );
  const [applications, setApplications] = useState<ApplicationEntry[]>(() =>
    loadSavedApplications(),
  );

  const [loadingModules, setLoadingModules] = useState<Record<string, boolean>>({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>('');
  const [lastCacheHit, setLastCacheHit] = useState<boolean | null>(null);
  const coachRequestSeq = useRef(0);

  const [discoverData, setDiscoverData] = useState<DiscoverData | null>(null);
  const [roadmapData, setRoadmapData] = useState<RoadmapData | null>(null);
  const [completedMilestoneIds, setCompletedMilestoneIds] = useState<string[]>([]);
  const [agentCoachData, setAgentCoachData] = useState<AgentCoachData | null>(null);
  const [projectsData, setProjectsData] = useState<ProjectsData | null>(null);
  const [resumeData, setResumeData] = useState<ResumeSurgeryData | null>(null);
  const [codeAuditData, setCodeAuditData] = useState<CodeAuditData | null>(null);
  const [outreachData, setOutreachData] = useState<OutreachData | null>(null);
  const [bypassData, setBypassData] = useState<OutreachData | null>(null);
  const [juryStartData, setJuryStartData] = useState<JuryStartData | null>(null);
  const [juryEvaluationData, setJuryEvaluationData] = useState<JuryEvaluationData | null>(null);
  const [opportunitiesData, setOpportunitiesData] = useState<OpportunitiesData | null>(null);

  const loadingModule = useMemo(
    () => Object.keys(loadingModules).find((key) => loadingModules[key]) ?? null,
    [loadingModules],
  );

  const setModuleLoading = useCallback((moduleName: string, active: boolean) => {
    setLoadingModules((prev) => {
      if (Boolean(prev[moduleName]) === active) {
        return prev;
      }
      return { ...prev, [moduleName]: active };
    });
  }, []);

  const clearError = useCallback(() => setErrorMessage(null), []);

  const runModuleAction = useCallback(
    async <T>(
      moduleKey: string,
      url: string,
      body: unknown,
      onSuccess: (data: T) => void,
      messages: { start: string; done: string; errorFallback: string },
      preserveExistingError = false,
    ): Promise<string | null> => {
      setModuleLoading(moduleKey, true);
      if (!preserveExistingError) {
        setErrorMessage(null);
      }
      setLiveAnnouncement(messages.start);
      try {
        const res = await postJson<T>(url, body);
        onSuccess(res.data);
        setLastCacheHit(res.cached);
        setLiveAnnouncement(messages.done);
        return null;
      } catch (err) {
        const msg = err instanceof Error ? err.message : messages.errorFallback;
        setErrorMessage(msg);
        setLiveAnnouncement(`Error: ${msg}`);
        return msg;
      } finally {
        setModuleLoading(moduleKey, false);
      }
    },
    [setModuleLoading],
  );

  const runDiscover = useCallback(
    async (input: { topic: string; currentSemester: string; targetDomain: string }) => {
      await runModuleAction<DiscoverData>('discover', '/api/discover', input, setDiscoverData, {
        start: 'Translating college topic into production engineering use cases.',
        done: 'Industry Reality Translation ready.',
        errorFallback: 'Failed to translate topic.',
      });
    },
    [runModuleAction],
  );

  const runRoadmap = useCallback(
    async (input: { goal: string; currentSkills: string; weeklyHours: number }) => {
      await runModuleAction<RoadmapData>(
        'roadmap',
        '/api/roadmap',
        input,
        (data) => {
          setRoadmapData(data);
          setCompletedMilestoneIds([]);
        },
        {
          start: 'Generating purpose-driven reverse roadmap.',
          done: 'Reverse roadmap generated across three phases.',
          errorFallback: 'Failed to generate roadmap.',
        },
      );
    },
    [runModuleAction],
  );

  const runAgentCoach = useCallback(
    async (input: {
      goal: string;
      completedMilestones: string[];
      nextMilestone: string;
      question?: string;
    }) => {
      const requestId = ++coachRequestSeq.current;
      setModuleLoading('coach', true);
      setErrorMessage(null);
      setLiveAnnouncement('Updating AI Career Agent guidance.');
      try {
        const res = await postJson<AgentCoachData>('/api/agent-coach', input);
        if (requestId !== coachRequestSeq.current) return;
        setAgentCoachData(res.data);
        setLastCacheHit(res.cached);
        setLiveAnnouncement('Career Agent coaching updated.');
      } catch (err) {
        if (requestId !== coachRequestSeq.current) return;
        const msg = err instanceof Error ? err.message : 'Failed to reach Career Agent.';
        setErrorMessage(msg);
        setLiveAnnouncement(`Error: ${msg}`);
      } finally {
        if (requestId === coachRequestSeq.current) {
          setModuleLoading('coach', false);
        }
      }
    },
    [setModuleLoading],
  );

  const toggleMilestone = useCallback(
    (milestoneId: string) => {
      setCompletedMilestoneIds((prev) => {
        const exists = prev.includes(milestoneId);
        const next = exists ? prev.filter((id) => id !== milestoneId) : [...prev, milestoneId];

        if (roadmapData) {
          const completedTitles = roadmapData.milestones
            .filter((m) => next.includes(m.id))
            .map((m) => m.title);
          const nextMilestoneObj =
            roadmapData.milestones.find((m) => !next.includes(m.id)) ||
            roadmapData.milestones[roadmapData.milestones.length - 1];

          void runAgentCoach({
            goal: profile.targetRole,
            completedMilestones: completedTitles,
            nextMilestone: nextMilestoneObj?.title || 'Final Hiring Jury Defense',
            question: exists
              ? 'I unchecked a milestone to review it deeply. What gap should I verify?'
              : 'I just completed this milestone. What concrete evidence should I push next?',
          });
        }
        return next;
      });
    },
    [profile.targetRole, roadmapData, runAgentCoach],
  );

  const runProjects = useCallback(
    async (input: { targetRole: string; coreStack: string; experienceLevel: string }) => {
      await runModuleAction<ProjectsData>('projects', '/api/projects', input, setProjectsData, {
        start: 'Generating industry-grade non-clone project specifications.',
        done: 'Anti-tutorial project briefs generated.',
        errorFallback: 'Failed to generate projects.',
      });
    },
    [runModuleAction],
  );

  const runCodeAudit = useCallback(
    async (input: {
      repoUrl: string;
      codeOrReadme: string;
      targetRole: string;
      claimedStack: string;
    }) => {
      await runModuleAction<CodeAuditData>(
        'codeAudit',
        '/api/code-audit',
        input,
        setCodeAuditData,
        {
          start: 'Auditing repository quality, security, tests, and AI originality.',
          done: 'Code Proof audit report ready.',
          errorFallback: 'Failed to audit repository or code snippet.',
        },
      );
    },
    [runModuleAction],
  );

  const runOutreach = useCallback(
    async (input: {
      mode: 'referralDm' | 'coldEmail' | 'rejectionRecovery';
      targetRole: string;
      targetCompany: string;
      companyTier: 'Startup' | 'Product MNC' | 'High-Growth Scaleup';
      proofHighlight: string;
      rejectionContext: string;
    }) => {
      await runModuleAction<OutreachData>('outreach', '/api/outreach', input, setOutreachData, {
        start: 'Drafting proof-backed outreach and rejection recovery strategy.',
        done: 'Outreach and recovery playbook generated.',
        errorFallback: 'Failed to generate outreach plan.',
      });
    },
    [runModuleAction],
  );

  const runBypassPlaybook = useCallback(
    async (input: {
      targetStartup: string;
      targetRole: string;
      proofHighlight: string;
      cgpaConstraint: string;
    }) => {
      await runModuleAction<OutreachData>(
        'bypass',
        '/api/outreach',
        {
          mode: 'coldEmail',
          targetRole: input.targetRole,
          targetCompany: input.targetStartup,
          companyTier: 'Startup',
          proofHighlight: input.proofHighlight,
          rejectionContext: input.cgpaConstraint,
        },
        setBypassData,
        {
          start: 'Generating Tier-2/3 and Low-CGPA off-campus bypass playbook.',
          done: 'Off-campus CGPA bypass playbook ready.',
          errorFallback: 'Failed to personalize off-campus bypass playbook.',
        },
      );
    },
    [runModuleAction],
  );

  const runResumeSurgery = useCallback(
    async (input: { resumeText: string; targetRole: string; pdfFile: File | null }) => {
      setModuleLoading('resume', true);
      setErrorMessage(null);
      setLiveAnnouncement('Running Resume Surgery redline diff analysis.');
      try {
        let payload: ApiEnvelope<ResumeSurgeryData> | null = null;
        for (let attempt = 0; attempt < 2; attempt++) {
          let res: Response;
          if (input.pdfFile) {
            const formData = new FormData();
            formData.append('targetRole', input.targetRole);
            if (input.resumeText.trim()) {
              formData.append('resumeText', input.resumeText.trim());
            }
            formData.append('resumePdf', input.pdfFile);
            res = await fetch('/api/resume-surgery', { method: 'POST', body: formData });
          } else {
            res = await fetch('/api/resume-surgery', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
              body: JSON.stringify({ resumeText: input.resumeText, targetRole: input.targetRole }),
            });
          }
          payload = await parseEnvelope<ResumeSurgeryData>(res, 'Resume Surgery failed');
          if (res.ok) break;
          const isTransientUnavailable =
            res.status === 503 && payload.error?.code === 'AI_TEMPORARILY_UNAVAILABLE';
          if (isTransientUnavailable && attempt === 0) {
            await new Promise((resolve) => setTimeout(resolve, 1200));
            continue;
          }
          throw new Error(payload.error?.message || `Resume Surgery failed (${res.status}).`);
        }
        if (!payload) throw new Error('Resume Surgery failed to return a payload.');
        setResumeData(payload.data);
        setLastCacheHit(Boolean(payload.cached));
        setLiveAnnouncement('Resume Surgery redline diff completed.');
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to run Resume Surgery.';
        setErrorMessage(msg);
        setLiveAnnouncement(`Error: ${msg}`);
      } finally {
        setModuleLoading('resume', false);
      }
    },
    [setModuleLoading],
  );

  const runJuryStart = useCallback(
    async (input: { projectTitle: string; projectDescription: string; claimedStack: string }) => {
      setJuryEvaluationData(null);
      await runModuleAction<JuryStartData>(
        'jury-start',
        '/api/jury/start',
        input,
        setJuryStartData,
        {
          start: 'Convening Hiring Jury panel and inspecting your 20% original work.',
          done: 'Hiring Jury cross-examination questions ready.',
          errorFallback: 'Failed to start Hiring Jury.',
        },
      );
    },
    [runModuleAction],
  );

  const runJuryEvaluate = useCallback(
    async (input: {
      projectTitle: string;
      projectDescription: string;
      qaPairs: Array<{ panelist: string; question: string; answer: string }>;
    }) => {
      await runModuleAction<JuryEvaluationData>(
        'jury-evaluate',
        '/api/jury/evaluate',
        input,
        setJuryEvaluationData,
        {
          start: 'Scoring Hiring Jury defense across depth, trade-offs, and hireability.',
          done: 'Hiring Jury verdict delivered.',
          errorFallback: 'Failed to evaluate defense.',
        },
      );
    },
    [runModuleAction],
  );

  const runOpportunities = useCallback(
    async (input: {
      readinessScore: number;
      targetRole: string;
      primaryStack: string;
      completedModulesCount: number;
    }) => {
      await runModuleAction<OpportunitiesData>(
        'opportunities',
        '/api/opportunities',
        input,
        setOpportunitiesData,
        {
          start: 'Calculating readiness-gated hackathons, open source, and roles.',
          done: 'Readiness-gated action hub updated.',
          errorFallback: 'Failed to load opportunities.',
        },
      );
    },
    [runModuleAction],
  );

  const updateProfile = useCallback((nextProfile: StudentProfile) => {
    const derivedStack =
      nextProfile.skills.length > 0
        ? nextProfile.skills.map((s) => s.name).join(', ')
        : nextProfile.coreStack;
    const normalized: StudentProfile = { ...nextProfile, coreStack: derivedStack };
    setProfile(normalized);
    persistProfile(normalized);
    setLiveAnnouncement(`Profile updated for ${normalized.fullName}.`);
  }, []);

  const dailySprints = sprintMode === 'crunch' ? crunchSprints : regularSprints;

  const setSprintMode = useCallback((mode: SprintMode) => {
    setSprintModeState(mode);
    persistSprintMode(mode);
    setLiveAnnouncement(
      mode === 'crunch'
        ? 'Switched to Exam and Lab Crunch Mode with 25-minute micro-sprints.'
        : 'Switched to Regular Week execution sprint mode.',
    );
  }, []);

  const toggleSprintTask = useCallback(
    (id: string) => {
      const setter = sprintMode === 'crunch' ? setCrunchSprints : setRegularSprints;
      setter((prev) => {
        const next = prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
        persistSprints(next, sprintMode);
        return next;
      });
    },
    [sprintMode],
  );

  const addSprintTask = useCallback(
    (task: { title: string; durationMinutes: number; category: DailySprintTask['category'] }) => {
      const trimmed = task.title.trim();
      if (!trimmed) return;
      const setter = sprintMode === 'crunch' ? setCrunchSprints : setRegularSprints;
      setter((prev) => {
        const next: DailySprintTask[] = [
          ...prev,
          {
            id: `sprint-${sprintMode}-${Date.now()}`,
            title: trimmed,
            durationMinutes: task.durationMinutes,
            category: task.category,
            done: false,
          },
        ];
        persistSprints(next, sprintMode);
        return next;
      });
    },
    [sprintMode],
  );

  const removeSprintTask = useCallback(
    (id: string) => {
      const setter = sprintMode === 'crunch' ? setCrunchSprints : setRegularSprints;
      setter((prev) => {
        const next = prev.filter((t) => t.id !== id);
        persistSprints(next, sprintMode);
        return next;
      });
    },
    [sprintMode],
  );

  const addApplication = useCallback((entry: Omit<ApplicationEntry, 'id' | 'updatedAt'>) => {
    setApplications((prev) => {
      const next: ApplicationEntry[] = [
        {
          ...entry,
          id: `app-${Date.now()}`,
          updatedAt: new Date().toISOString().slice(0, 10),
        },
        ...prev,
      ];
      persistApplications(next);
      return next;
    });
  }, []);

  const updateApplicationStage = useCallback((id: string, stage: ApplicationStage) => {
    setApplications((prev) => {
      const next = prev.map((a) =>
        a.id === id ? { ...a, stage, updatedAt: new Date().toISOString().slice(0, 10) } : a,
      );
      persistApplications(next);
      return next;
    });
  }, []);

  const removeApplication = useCallback((id: string) => {
    setApplications((prev) => {
      const next = prev.filter((a) => a.id !== id);
      persistApplications(next);
      return next;
    });
  }, []);

  const launchCareerClarity = useCallback(
    async (submittedProfile: StudentProfile) => {
      updateProfile(submittedProfile);
      setHasOnboarded(true);
      setActiveTab('overview');
      setErrorMessage(null);
      const discoverErr = await runModuleAction<DiscoverData>(
        'discover',
        '/api/discover',
        {
          topic: submittedProfile.collegeTopic,
          currentSemester:
            `${submittedProfile.currentSemester} ${submittedProfile.degreeProgram}`.trim(),
          targetDomain: submittedProfile.targetRole,
        },
        setDiscoverData,
        {
          start: 'Translating college topic into production workflows.',
          done: 'Industry reality mapped.',
          errorFallback: 'Failed to translate topic.',
        },
        true,
      );
      const roadmapErr = await runModuleAction<RoadmapData>(
        'roadmap',
        '/api/roadmap',
        {
          goal: submittedProfile.targetRole,
          currentSkills:
            submittedProfile.skills.length > 0
              ? submittedProfile.skills.map((s) => s.name).join(', ')
              : submittedProfile.coreStack,
          weeklyHours: submittedProfile.weeklyHours,
        },
        (data) => {
          setRoadmapData(data);
          setCompletedMilestoneIds([]);
        },
        {
          start: 'Generating 3-phase reverse roadmap.',
          done: 'Career plan ready.',
          errorFallback: 'Failed to build roadmap.',
        },
        true,
      );
      setErrorMessage(discoverErr || roadmapErr);
    },
    [runModuleAction, updateProfile],
  );

  const resetToConfusion = useCallback(() => {
    setDiscoverData(null);
    setRoadmapData(null);
    setCompletedMilestoneIds([]);
    setAgentCoachData(null);
    setProjectsData(null);
    setResumeData(null);
    setCodeAuditData(null);
    setOutreachData(null);
    setBypassData(null);
    setJuryStartData(null);
    setJuryEvaluationData(null);
    setOpportunitiesData(null);
    setErrorMessage(null);
    setActiveTab('profile');
    setLiveAnnouncement('Started a fresh student profile session.');
  }, []);

  const ecosystemBlocks: EcosystemBlockProgress[] = useMemo(
    () => [
      {
        id: 1,
        name: 'Discover',
        moduleTitle: 'Industry Reality Translator',
        tab: 'discover',
        completed: Boolean(discoverData),
        summary: discoverData
          ? `${discoverData.productionUseCases.length} production systems mapped`
          : 'Translate coursework into production context',
      },
      {
        id: 2,
        name: 'Roadmap',
        moduleTitle: 'Purpose-Driven Reverse Roadmap',
        tab: 'roadmap',
        completed: Boolean(roadmapData && completedMilestoneIds.length > 0),
        summary: roadmapData
          ? `${completedMilestoneIds.length}/${roadmapData.milestones.length} milestones verified`
          : 'Reverse-engineer milestones from target role',
      },
      {
        id: 3,
        name: 'Learn & Upskill',
        moduleTitle: 'Dynamic AI Career Agent',
        tab: 'roadmap',
        completed: Boolean(agentCoachData),
        summary: agentCoachData
          ? agentCoachData.statusHeadline
          : 'Context-aware coaching linked to milestones',
      },
      {
        id: 4,
        name: 'Build & Showcase',
        moduleTitle: 'Anti-Tutorial Project Generator',
        tab: 'projects',
        completed: Boolean(projectsData || codeAuditData),
        summary: codeAuditData
          ? `Code Audit ${codeAuditData.overallScore}/100`
          : projectsData
            ? `${projectsData.projects.length} production specs generated`
            : 'Replace clones with engineering constraints',
      },
      {
        id: 5,
        name: 'Professional Identity',
        moduleTitle: 'Resume Surgery Redline Diff',
        tab: 'resume',
        completed: Boolean(resumeData),
        summary: resumeData
          ? `${resumeData.bulletDiffs.length} bullets upgraded`
          : 'Upgrade weak bullets with measurable diffs',
      },
      {
        id: 6,
        name: 'Hiring Jury',
        moduleTitle: 'Defend Your 20% Panel',
        tab: 'jury',
        completed: Boolean(juryEvaluationData),
        summary: juryEvaluationData
          ? `${juryEvaluationData.verdictStatus} (${juryEvaluationData.scores.overallScore}%)`
          : 'Defend architecture against 3-person panel',
      },
      {
        id: 7,
        name: 'Opportunities',
        moduleTitle: 'Hackathons & Open Source',
        tab: 'opportunities',
        completed: Boolean(opportunitiesData || outreachData),
        summary: opportunitiesData
          ? `${opportunitiesData.hackathonTracks.length} tracks curated`
          : outreachData
            ? 'Referral & rejection strategy drafted'
            : 'Unlock high-signal engineering tracks',
      },
      {
        id: 8,
        name: 'Internships / Jobs',
        moduleTitle: 'Readiness-Gated Action Hub',
        tab: 'opportunities',
        completed: Boolean(opportunitiesData && juryEvaluationData),
        summary: opportunitiesData
          ? `${opportunitiesData.targetRoles.length} target roles calibrated`
          : 'Unlock roles by verified readiness',
      },
    ],
    [
      discoverData,
      roadmapData,
      completedMilestoneIds.length,
      agentCoachData,
      projectsData,
      codeAuditData,
      resumeData,
      juryEvaluationData,
      opportunitiesData,
      outreachData,
    ],
  );

  const completedModulesCount = useMemo(
    () => ecosystemBlocks.filter((b) => b.completed).length,
    [ecosystemBlocks],
  );

  const readiness: ReadinessSnapshot = useMemo(
    () =>
      computeClientReadiness({
        totalMilestones: roadmapData?.milestones.length ?? 0,
        completedMilestones: completedMilestoneIds.length,
        juryAverageScore: juryEvaluationData?.scores.overallScore ?? null,
        completedModulesCount,
      }),
    [
      roadmapData?.milestones.length,
      completedMilestoneIds.length,
      juryEvaluationData?.scores.overallScore,
      completedModulesCount,
    ],
  );

  const skillStats = useMemo(() => {
    const total = profile.skills.length;
    const readyCount = profile.skills.filter((s) => s.level >= 3).length;
    const remainingCount = Math.max(0, total - readyCount);
    const avg =
      total > 0
        ? Number((profile.skills.reduce((acc, s) => acc + s.level, 0) / total).toFixed(1))
        : 0;
    return { total, readyCount, remainingCount, averageLevel: avg };
  }, [profile.skills]);

  return {
    hasOnboarded,
    setHasOnboarded,
    activeTab,
    setActiveTab,
    profile,
    setProfile,
    updateProfile,
    skillStats,
    sprintMode,
    setSprintMode,
    dailySprints,
    toggleSprintTask,
    addSprintTask,
    removeSprintTask,
    applications,
    addApplication,
    updateApplicationStage,
    removeApplication,
    loadingModule,
    loadingModules,
    errorMessage,
    clearError,
    liveAnnouncement,
    lastCacheHit,
    discoverData,
    roadmapData,
    completedMilestoneIds,
    agentCoachData,
    projectsData,
    resumeData,
    codeAuditData,
    outreachData,
    bypassData,
    juryStartData,
    juryEvaluationData,
    opportunitiesData,
    ecosystemBlocks,
    completedModulesCount,
    readiness,
    launchCareerClarity,
    resetToConfusion,
    runDiscover,
    runRoadmap,
    runAgentCoach,
    toggleMilestone,
    runProjects,
    runCodeAudit,
    runOutreach,
    runBypassPlaybook,
    runResumeSurgery,
    runJuryStart,
    runJuryEvaluate,
    runOpportunities,
  };
}
