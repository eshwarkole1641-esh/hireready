export type WorkspaceTab =
  | 'overview'
  | 'discover'
  | 'roadmap'
  | 'codeAudit'
  | 'projects'
  | 'resume'
  | 'outreach'
  | 'jury'
  | 'opportunities'
  | 'profile';

export type AvatarStyle = 'cobalt' | 'emerald' | 'indigo' | 'amber';

export interface ProfileSkill {
  name: string;
  level: number;
}

export interface StudentProfile {
  fullName: string;
  avatarStyle: AvatarStyle;
  degreeProgram: string;
  currentSemester: string;
  collegeName: string;
  collegeTopic: string;
  targetRole: string;
  coreStack: string;
  weeklyHours: number;
  dailySprintMinutes: number;
  placementDeadline: string;
  skills: ProfileSkill[];
  confusionNote: string;
}

export type SprintMode = 'regular' | 'crunch';

export interface DailySprintTask {
  id: string;
  title: string;
  durationMinutes: number;
  category: 'Code Proof' | 'System Design' | 'Outreach' | 'DSA Why';
  done: boolean;
}

export type ApplicationStage =
  'Saved' | 'Applied' | 'OA / Task' | 'Interviewing' | 'Rejected' | 'Offer';

export interface ApplicationEntry {
  id: string;
  company: string;
  role: string;
  tier: 'Startup' | 'Product MNC' | 'High-Growth Scaleup';
  stage: ApplicationStage;
  note: string;
  updatedAt: string;
}

export interface DiscoverData {
  topicSummary: string;
  blindGrindTrap: string;
  productionUseCases: Array<{
    companyContext: string;
    systemProblem: string;
    howTopicSolvesIt: string;
    measurableImpact: string;
  }>;
  careerPaths: Array<{
    track: 'Core Engineering' | 'High-Growth Product' | 'Emerging AI/Systems';
    roleTitle: string;
    dayInTheLife: string[];
    coreProductionSkills: string[];
    salaryBandIndia: string;
  }>;
}

export interface RoadmapMilestone {
  id: string;
  phase: 'Foundations (The Why)' | 'Production Skills (The How)' | 'Proof-of-Work (The Evidence)';
  title: string;
  whyItMatters: string;
  actionableDeliverable: string;
  estimatedHours: number;
}

export interface RoadmapData {
  goalSummary: string;
  reverseStrategy: string;
  milestones: RoadmapMilestone[];
}

export interface AgentCoachData {
  statusHeadline: string;
  tacticalAdvice: string;
  verificationChecklist: string[];
  recommendedMicroTask: string;
}

export interface ProjectsData {
  bannedClones: string[];
  projects: Array<{
    title: string;
    problemStatement: string;
    engineeringConstraints: string[];
    architecturalTradeoffs: Array<{
      decision: string;
      optionA: string;
      optionB: string;
      recommendedChoice: string;
    }>;
    hireabilityRubric: string[];
    twentyPercentOriginalityHook: string;
  }>;
}

export interface ResumeSurgeryData {
  roleFitSummary: string;
  atsImpactDelta: string;
  bulletDiffs: Array<{
    section: string;
    beforeWeak: string;
    afterMetricDriven: string;
    engineeringRationale: string;
  }>;
  missingSkills: Array<{
    skill: string;
    priority: 'Critical' | 'High' | 'Recommended';
    howToProveIt: string;
  }>;
}

export interface CodeAuditData {
  overallScore: number;
  verdictLabel: string;
  summary: string;
  metrics: {
    codeQuality: number;
    securityHygiene: number;
    testingRigor: number;
    architectureDepth: number;
    aiOriginality: number;
  };
  topFindings: Array<{
    category: string;
    severity: 'Critical' | 'High' | 'Polish';
    issue: string;
    concreteFix: string;
    codePatch: string;
  }>;
  readmeUpgradeSummary: string;
  juryDefenseHook: string;
  repoMeta?: {
    owner: string;
    repo: string;
    description: string;
    primaryLanguage: string;
    stars: number;
    topFiles: string[];
  };
}

export interface OutreachData {
  strategySummary: string;
  primaryMessage: {
    subject: string;
    body: string;
    followUpAfterDays: number;
  };
  alternateLinkedInNote: string;
  rejectionDiagnosis: {
    likelyRootCause: string;
    gapsIdentified: string[];
    recovery72HrPlan: string[];
  };
  doNotSayWarnings: string[];
}

export interface JuryQuestion {
  id: string;
  panelist: 'Tech Lead' | 'Security Engineer' | 'Engineering Director';
  focusArea: string;
  question: string;
  whatJuryListensFor: string;
}

export interface JuryStartData {
  panelBriefing: string;
  suspectedAiBoilerplate: string;
  twentyPercentFocus: string;
  questions: JuryQuestion[];
}

export interface JuryEvaluationData {
  scores: {
    depthOfUnderstanding: number;
    tradeoffReasoning: number;
    hireability: number;
    overallScore: number;
  };
  verdictStatus: 'Strong Hire' | 'Conditional Pass' | 'Needs Deepening';
  panelistFeedback: Array<{
    panelist: string;
    critique: string;
    strengthNoted: string;
  }>;
  redFlagsDetected: string[];
  actionableNextSteps: string[];
  verdictSummary: string;
}

export interface OpportunitiesData {
  readinessInterpretation: string;
  hackathonTracks: Array<{
    name: string;
    theme: string;
    requiredReadiness: number;
    winningAngle: string;
  }>;
  openSourceTargets: Array<{
    repoCategory: string;
    contributionType: string;
    requiredReadiness: number;
    whyHiringManagersCare: string;
  }>;
  targetRoles: Array<{
    roleTitle: string;
    companyTier: string;
    requiredReadiness: number;
    keyProofRequired: string;
  }>;
}

export interface EcosystemBlockProgress {
  id: number;
  name: string;
  moduleTitle: string;
  tab: WorkspaceTab;
  completed: boolean;
  summary: string;
}

export interface ReadinessSnapshot {
  score: number;
  tier: 'Foundation' | 'Builder' | 'Interview-Ready' | 'Production-Ready';
  breakdown: {
    roadmapPoints: number;
    juryPoints: number;
    coveragePoints: number;
  };
  unlockedGates: string[];
}
