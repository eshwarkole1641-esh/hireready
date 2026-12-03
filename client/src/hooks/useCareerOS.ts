import { useCallback, useMemo, useRef, useState } from 'react';
import type {
  AgentCoachData,
  DiscoverData,
  EcosystemBlockProgress,
  JuryEvaluationData,
  JuryStartData,
  OpportunitiesData,
  ProjectsData,
  ReadinessSnapshot,
  ResumeSurgeryData,
  RoadmapData,
  StudentProfile,
  WorkspaceTab,
} from '../types/career';
import { computeClientReadiness } from '../utils/readiness';

interface ApiEnvelope<T> {
  data: T;
  cached?: boolean;
  error?: {
    code?: string;
    message?: string;
  };
}

async function parseEnvelope<T>(res: Response, fallbackError: string): Promise<ApiEnvelope<T>> {
  const rawText = await res.text();
  if (!rawText) {
    if (!res.ok) {
      throw new Error(`${fallbackError} (${res.status}).`);
    }
    throw new Error('Server returned an empty response payload.');
  }
  try {
    return JSON.parse(rawText) as ApiEnvelope<T>;
  } catch {
    throw new Error(
      res.ok
        ? 'Received malformed JSON from server.'
        : `${fallbackError} (${res.status}). Please retry shortly.`,
    );
  }
}

async function postJson<T>(url: string, body: unknown): Promise<{ data: T; cached: boolean }> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(body),
    });

    const payload = await parseEnvelope<T>(res, 'Request failed');
    if (res.ok) {
      return {
        data: payload.data,
        cached: Boolean(payload.cached),
      };
    }

    const isTransientUnavailable =
      res.status === 503 && payload.error?.code === 'AI_TEMPORARILY_UNAVAILABLE';
    if (isTransientUnavailable && attempt === 0) {
      await new Promise((resolve) => setTimeout(resolve, 1200));
      continue;
    }

    throw new Error(payload.error?.message || `Request failed with status ${res.status}.`);
  }

  throw new Error('Request failed after retry.');
}

export function useCareerOS() {
  const [hasOnboarded, setHasOnboarded] = useState(false);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');
  const [profile, setProfile] = useState<StudentProfile>({
    collegeTopic: 'Arrays & Sliding Window',
    currentSemester: '6th Semester B.Tech CSE',
    targetRole: 'Backend Software Engineer',
    coreStack: 'TypeScript, Node.js, PostgreSQL, Redis',
    weeklyHours: 14,
    confusionNote:
      'I have solved 180 DSA questions and built a Netflix UI clone, but I freeze when asked how systems actually work in production.',
  });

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

  const executeDiscover = useCallback(
    async (
      input: { topic: string; currentSemester: string; targetDomain: string },
      options?: { preserveExistingError?: boolean },
    ): Promise<string | null> => {
      setModuleLoading('discover', true);
      if (!options?.preserveExistingError) {
        setErrorMessage(null);
      }
      setLiveAnnouncement('Translating college topic into production engineering use cases.');
      try {
        const res = await postJson<DiscoverData>('/api/discover', input);
        setDiscoverData(res.data);
        setLastCacheHit(res.cached);
        setLiveAnnouncement('Industry Reality Translation ready.');
        return null;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to translate topic.';
        setErrorMessage(msg);
        setLiveAnnouncement(`Error: ${msg}`);
        return msg;
      } finally {
        setModuleLoading('discover', false);
      }
    },
    [setModuleLoading],
  );

  const runDiscover = useCallback(
    async (input: { topic: string; currentSemester: string; targetDomain: string }) => {
      await executeDiscover(input);
    },
    [executeDiscover],
  );

  const executeRoadmap = useCallback(
    async (
      input: { goal: string; currentSkills: string; weeklyHours: number },
      options?: { preserveExistingError?: boolean },
    ): Promise<string | null> => {
      setModuleLoading('roadmap', true);
      if (!options?.preserveExistingError) {
        setErrorMessage(null);
      }
      setLiveAnnouncement('Generating purpose-driven reverse roadmap.');
      try {
        const res = await postJson<RoadmapData>('/api/roadmap', input);
        setRoadmapData(res.data);
        setCompletedMilestoneIds([]);
        setLastCacheHit(res.cached);
        setLiveAnnouncement('Reverse roadmap generated across three phases.');
        return null;
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to generate roadmap.';
        setErrorMessage(msg);
        setLiveAnnouncement(`Error: ${msg}`);
        return msg;
      } finally {
        setModuleLoading('roadmap', false);
      }
    },
    [setModuleLoading],
  );

  const runRoadmap = useCallback(
    async (input: { goal: string; currentSkills: string; weeklyHours: number }) => {
      await executeRoadmap(input);
    },
    [executeRoadmap],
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
        if (requestId !== coachRequestSeq.current) {
          return;
        }
        setAgentCoachData(res.data);
        setLastCacheHit(res.cached);
        setLiveAnnouncement('Career Agent coaching updated.');
      } catch (err) {
        if (requestId !== coachRequestSeq.current) {
          return;
        }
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
      setModuleLoading('projects', true);
      setErrorMessage(null);
      setLiveAnnouncement('Generating industry-grade non-clone project specifications.');
      try {
        const res = await postJson<ProjectsData>('/api/projects', input);
        setProjectsData(res.data);
        setLastCacheHit(res.cached);
        setLiveAnnouncement('Anti-tutorial project briefs generated.');
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to generate projects.';
        setErrorMessage(msg);
        setLiveAnnouncement(`Error: ${msg}`);
      } finally {
        setModuleLoading('projects', false);
      }
    },
    [setModuleLoading],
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
            res = await fetch('/api/resume-surgery', {
              method: 'POST',
              body: formData,
            });
          } else {
            res = await fetch('/api/resume-surgery', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
              },
              body: JSON.stringify({
                resumeText: input.resumeText,
                targetRole: input.targetRole,
              }),
            });
          }
          payload = await parseEnvelope<ResumeSurgeryData>(res, 'Resume Surgery failed');
          if (res.ok) {
            break;
          }
          const isTransientUnavailable =
            res.status === 503 && payload.error?.code === 'AI_TEMPORARILY_UNAVAILABLE';
          if (isTransientUnavailable && attempt === 0) {
            await new Promise((resolve) => setTimeout(resolve, 1200));
            continue;
          }
          throw new Error(payload.error?.message || `Resume Surgery failed (${res.status}).`);
        }
        if (!payload) {
          throw new Error('Resume Surgery failed to return a payload.');
        }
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
      setModuleLoading('jury-start', true);
      setErrorMessage(null);
      setJuryEvaluationData(null);
      setLiveAnnouncement('Convening Hiring Jury panel and inspecting your 20% original work.');
      try {
        const res = await postJson<JuryStartData>('/api/jury/start', input);
        setJuryStartData(res.data);
        setLastCacheHit(res.cached);
        setLiveAnnouncement('Hiring Jury cross-examination questions ready.');
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to start Hiring Jury.';
        setErrorMessage(msg);
        setLiveAnnouncement(`Error: ${msg}`);
      } finally {
        setModuleLoading('jury-start', false);
      }
    },
    [setModuleLoading],
  );

  const runJuryEvaluate = useCallback(
    async (input: {
      projectTitle: string;
      projectDescription: string;
      qaPairs: Array<{ panelist: string; question: string; answer: string }>;
    }) => {
      setModuleLoading('jury-evaluate', true);
      setErrorMessage(null);
      setLiveAnnouncement('Scoring Hiring Jury defense across depth, trade-offs, and hireability.');
      try {
        const res = await postJson<JuryEvaluationData>('/api/jury/evaluate', input);
        setJuryEvaluationData(res.data);
        setLastCacheHit(res.cached);
        setLiveAnnouncement(`Hiring Jury verdict delivered: ${res.data.verdictStatus}.`);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to evaluate defense.';
        setErrorMessage(msg);
        setLiveAnnouncement(`Error: ${msg}`);
      } finally {
        setModuleLoading('jury-evaluate', false);
      }
    },
    [setModuleLoading],
  );

  const runOpportunities = useCallback(
    async (input: {
      readinessScore: number;
      targetRole: string;
      primaryStack: string;
      completedModulesCount: number;
    }) => {
      setModuleLoading('opportunities', true);
      setErrorMessage(null);
      setLiveAnnouncement('Calculating readiness-gated hackathons, open source, and roles.');
      try {
        const res = await postJson<OpportunitiesData>('/api/opportunities', input);
        setOpportunitiesData(res.data);
        setLastCacheHit(res.cached);
        setLiveAnnouncement('Readiness-gated action hub updated.');
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to load opportunities.';
        setErrorMessage(msg);
        setLiveAnnouncement(`Error: ${msg}`);
      } finally {
        setModuleLoading('opportunities', false);
      }
    },
    [setModuleLoading],
  );

  const launchCareerClarity = useCallback(
    async (submittedProfile: StudentProfile) => {
      setProfile(submittedProfile);
      setHasOnboarded(true);
      setActiveTab('overview');
      setErrorMessage(null);
      setModuleLoading('discover', true);
      setModuleLoading('roadmap', true);
      try {
        const discoverError = await executeDiscover(
          {
            topic: submittedProfile.collegeTopic,
            currentSemester: submittedProfile.currentSemester,
            targetDomain: submittedProfile.targetRole,
          },
          { preserveExistingError: true },
        );
        const roadmapError = await executeRoadmap(
          {
            goal: submittedProfile.targetRole,
            currentSkills: submittedProfile.coreStack,
            weeklyHours: submittedProfile.weeklyHours,
          },
          { preserveExistingError: true },
        );
        const combinedError = discoverError || roadmapError;
        setErrorMessage(combinedError);
      } finally {
        setModuleLoading('discover', false);
        setModuleLoading('roadmap', false);
      }
    },
    [executeDiscover, executeRoadmap, setModuleLoading],
  );

  const resetToConfusion = useCallback(() => {
    setHasOnboarded(false);
    setActiveTab('overview');
    setErrorMessage(null);
  }, []);

  const ecosystemBlocks: EcosystemBlockProgress[] = useMemo(() => {
    return [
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
        completed: Boolean(projectsData),
        summary: projectsData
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
        completed: Boolean(opportunitiesData),
        summary: opportunitiesData
          ? `${opportunitiesData.hackathonTracks.length} tracks curated`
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
    ];
  }, [
    discoverData,
    roadmapData,
    completedMilestoneIds.length,
    agentCoachData,
    projectsData,
    resumeData,
    juryEvaluationData,
    opportunitiesData,
  ]);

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

  return {
    hasOnboarded,
    setHasOnboarded,
    activeTab,
    setActiveTab,
    profile,
    setProfile,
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
    runResumeSurgery,
    runJuryStart,
    runJuryEvaluate,
    runOpportunities,
  };
}
