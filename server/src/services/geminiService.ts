import { GoogleGenAI, Schema, ThinkingLevel, Type } from '@google/genai';
import { AppError } from '../middleware/errorMiddleware';
import type {
  AgentCoachInput,
  DiscoverInput,
  JuryEvaluateInput,
  JuryStartInput,
  OpportunitiesInput,
  ProjectsInput,
  ResumeSurgeryInput,
  RoadmapInput,
} from '../schemas/careerSchemas';

export interface DiscoverResponse {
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

export interface RoadmapResponse {
  goalSummary: string;
  reverseStrategy: string;
  milestones: RoadmapMilestone[];
}

export interface AgentCoachResponse {
  statusHeadline: string;
  tacticalAdvice: string;
  verificationChecklist: string[];
  recommendedMicroTask: string;
}

export interface ProjectsResponse {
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

export interface ResumeSurgeryResponse {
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

export interface JuryQuestion {
  id: string;
  panelist: 'Tech Lead' | 'Security Engineer' | 'Engineering Director';
  focusArea: string;
  question: string;
  whatJuryListensFor: string;
}

export interface JuryStartResponse {
  panelBriefing: string;
  suspectedAiBoilerplate: string;
  twentyPercentFocus: string;
  questions: JuryQuestion[];
}

export interface JuryEvaluationResponse {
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

export interface OpportunitiesResponse {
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

export interface AiExecutionService {
  translateIndustryReality(input: DiscoverInput): Promise<DiscoverResponse>;
  generateReverseRoadmap(input: RoadmapInput): Promise<RoadmapResponse>;
  coachRoadmapStep(input: AgentCoachInput): Promise<AgentCoachResponse>;
  generateAntiTutorialProjects(input: ProjectsInput): Promise<ProjectsResponse>;
  performResumeSurgery(
    input: ResumeSurgeryInput,
    pdfData?: { base64: string; extractedText: string },
  ): Promise<ResumeSurgeryResponse>;
  startHiringJury(input: JuryStartInput): Promise<JuryStartResponse>;
  evaluateHiringJury(input: JuryEvaluateInput): Promise<JuryEvaluationResponse>;
  recommendOpportunities(input: OpportunitiesInput): Promise<OpportunitiesResponse>;
}

const DISCOVER_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    topicSummary: { type: Type.STRING },
    blindGrindTrap: { type: Type.STRING },
    productionUseCases: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          companyContext: { type: Type.STRING },
          systemProblem: { type: Type.STRING },
          howTopicSolvesIt: { type: Type.STRING },
          measurableImpact: { type: Type.STRING },
        },
        required: ['companyContext', 'systemProblem', 'howTopicSolvesIt', 'measurableImpact'],
      },
    },
    careerPaths: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          track: { type: Type.STRING },
          roleTitle: { type: Type.STRING },
          dayInTheLife: { type: Type.ARRAY, items: { type: Type.STRING } },
          coreProductionSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
          salaryBandIndia: { type: Type.STRING },
        },
        required: ['track', 'roleTitle', 'dayInTheLife', 'coreProductionSkills', 'salaryBandIndia'],
      },
    },
  },
  required: ['topicSummary', 'blindGrindTrap', 'productionUseCases', 'careerPaths'],
};

const ROADMAP_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    goalSummary: { type: Type.STRING },
    reverseStrategy: { type: Type.STRING },
    milestones: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          phase: { type: Type.STRING },
          title: { type: Type.STRING },
          whyItMatters: { type: Type.STRING },
          actionableDeliverable: { type: Type.STRING },
          estimatedHours: { type: Type.INTEGER },
        },
        required: [
          'id',
          'phase',
          'title',
          'whyItMatters',
          'actionableDeliverable',
          'estimatedHours',
        ],
      },
    },
  },
  required: ['goalSummary', 'reverseStrategy', 'milestones'],
};

const AGENT_COACH_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    statusHeadline: { type: Type.STRING },
    tacticalAdvice: { type: Type.STRING },
    verificationChecklist: { type: Type.ARRAY, items: { type: Type.STRING } },
    recommendedMicroTask: { type: Type.STRING },
  },
  required: ['statusHeadline', 'tacticalAdvice', 'verificationChecklist', 'recommendedMicroTask'],
};

const PROJECTS_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    bannedClones: { type: Type.ARRAY, items: { type: Type.STRING } },
    projects: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          problemStatement: { type: Type.STRING },
          engineeringConstraints: { type: Type.ARRAY, items: { type: Type.STRING } },
          architecturalTradeoffs: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                decision: { type: Type.STRING },
                optionA: { type: Type.STRING },
                optionB: { type: Type.STRING },
                recommendedChoice: { type: Type.STRING },
              },
              required: ['decision', 'optionA', 'optionB', 'recommendedChoice'],
            },
          },
          hireabilityRubric: { type: Type.ARRAY, items: { type: Type.STRING } },
          twentyPercentOriginalityHook: { type: Type.STRING },
        },
        required: [
          'title',
          'problemStatement',
          'engineeringConstraints',
          'architecturalTradeoffs',
          'hireabilityRubric',
          'twentyPercentOriginalityHook',
        ],
      },
    },
  },
  required: ['bannedClones', 'projects'],
};

const RESUME_SURGERY_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    roleFitSummary: { type: Type.STRING },
    atsImpactDelta: { type: Type.STRING },
    bulletDiffs: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          section: { type: Type.STRING },
          beforeWeak: { type: Type.STRING },
          afterMetricDriven: { type: Type.STRING },
          engineeringRationale: { type: Type.STRING },
        },
        required: ['section', 'beforeWeak', 'afterMetricDriven', 'engineeringRationale'],
      },
    },
    missingSkills: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          skill: { type: Type.STRING },
          priority: { type: Type.STRING },
          howToProveIt: { type: Type.STRING },
        },
        required: ['skill', 'priority', 'howToProveIt'],
      },
    },
  },
  required: ['roleFitSummary', 'atsImpactDelta', 'bulletDiffs', 'missingSkills'],
};

const JURY_START_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    panelBriefing: { type: Type.STRING },
    suspectedAiBoilerplate: { type: Type.STRING },
    twentyPercentFocus: { type: Type.STRING },
    questions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          panelist: { type: Type.STRING },
          focusArea: { type: Type.STRING },
          question: { type: Type.STRING },
          whatJuryListensFor: { type: Type.STRING },
        },
        required: ['id', 'panelist', 'focusArea', 'question', 'whatJuryListensFor'],
      },
    },
  },
  required: ['panelBriefing', 'suspectedAiBoilerplate', 'twentyPercentFocus', 'questions'],
};

const JURY_EVALUATE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    scores: {
      type: Type.OBJECT,
      properties: {
        depthOfUnderstanding: { type: Type.INTEGER },
        tradeoffReasoning: { type: Type.INTEGER },
        hireability: { type: Type.INTEGER },
        overallScore: { type: Type.INTEGER },
      },
      required: ['depthOfUnderstanding', 'tradeoffReasoning', 'hireability', 'overallScore'],
    },
    verdictStatus: { type: Type.STRING },
    panelistFeedback: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          panelist: { type: Type.STRING },
          critique: { type: Type.STRING },
          strengthNoted: { type: Type.STRING },
        },
        required: ['panelist', 'critique', 'strengthNoted'],
      },
    },
    redFlagsDetected: { type: Type.ARRAY, items: { type: Type.STRING } },
    actionableNextSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
    verdictSummary: { type: Type.STRING },
  },
  required: [
    'scores',
    'verdictStatus',
    'panelistFeedback',
    'redFlagsDetected',
    'actionableNextSteps',
    'verdictSummary',
  ],
};

const OPPORTUNITIES_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    readinessInterpretation: { type: Type.STRING },
    hackathonTracks: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          theme: { type: Type.STRING },
          requiredReadiness: { type: Type.INTEGER },
          winningAngle: { type: Type.STRING },
        },
        required: ['name', 'theme', 'requiredReadiness', 'winningAngle'],
      },
    },
    openSourceTargets: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          repoCategory: { type: Type.STRING },
          contributionType: { type: Type.STRING },
          requiredReadiness: { type: Type.INTEGER },
          whyHiringManagersCare: { type: Type.STRING },
        },
        required: [
          'repoCategory',
          'contributionType',
          'requiredReadiness',
          'whyHiringManagersCare',
        ],
      },
    },
    targetRoles: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          roleTitle: { type: Type.STRING },
          companyTier: { type: Type.STRING },
          requiredReadiness: { type: Type.INTEGER },
          keyProofRequired: { type: Type.STRING },
        },
        required: ['roleTitle', 'companyTier', 'requiredReadiness', 'keyProofRequired'],
      },
    },
  },
  required: ['readinessInterpretation', 'hackathonTracks', 'openSourceTargets', 'targetRoles'],
};

const RETIRED_MODELS = new Set([
  'gemini-1.5-flash',
  'gemini-1.5-pro',
  'gemini-pro',
  'gemini-2.0-flash',
  'gemini-2.0-pro',
  'gemini-2.0-flash-thinking',
  'gemini-2.5-flash',
]);

/**
 * Server-side Google GenAI service enforcing structured JSON schemas with gemini-4-hydrogen.
 */
export class GeminiService implements AiExecutionService {
  private readonly modelName: string;

  constructor(modelName?: string) {
    const candidate = (modelName || process.env.GEMINI_MODEL || '').trim();
    this.modelName = candidate && !RETIRED_MODELS.has(candidate) ? candidate : 'gemini-4-hydrogen';
  }

  private getClient(): GoogleGenAI {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      throw new AppError(
        503,
        'AI_KEY_MISSING',
        'GEMINI_API_KEY is not configured on the server. Configure it in Settings > Secrets.',
      );
    }
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }

  private async invokeModel<T>(
    ai: GoogleGenAI,
    model: string,
    systemInstruction: string,
    contents: string | { parts: Array<Record<string, unknown>> },
    responseSchema: Schema,
  ): Promise<T> {
    const config: Record<string, unknown> = {
      systemInstruction,
      responseMimeType: 'application/json',
      responseSchema,
    };
    if (model === 'gemini-4-hydrogen' || model === 'gemini-4-neon') {
      config.thinkingConfig = { thinkingLevel: ThinkingLevel.LOW };
    }
    const response = await ai.models.generateContent({
      model,
      contents,
      config,
    });
    const rawText = response.text?.trim();
    if (!rawText) {
      throw new AppError(502, 'AI_EMPTY_RESPONSE', 'Gemini returned an empty response payload.');
    }
    return JSON.parse(rawText) as T;
  }

  private async generateJson<T>(
    systemInstruction: string,
    contents: string | { parts: Array<Record<string, unknown>> },
    responseSchema: Schema,
  ): Promise<T> {
    const ai = this.getClient();
    const candidateModels =
      this.modelName === 'gemini-4-hydrogen'
        ? ['gemini-4-hydrogen', 'gemini-3.1-flash-lite', 'gemini-3.5-flash-lite']
        : [this.modelName];

    let activeModels = [...candidateModels];
    let lastError: unknown;

    for (let pass = 0; pass < 3 && activeModels.length > 0; pass++) {
      if (pass > 0) {
        const backoffMs = 900 * pass + Math.floor(Math.random() * 400);
        await new Promise((resolve) => setTimeout(resolve, backoffMs));
      }

      const nextPassModels: string[] = [];
      for (const model of activeModels) {
        try {
          return await this.invokeModel<T>(ai, model, systemInstruction, contents, responseSchema);
        } catch (error) {
          if (error instanceof AppError) {
            throw error;
          }
          lastError = error;
          const msg = error instanceof Error ? error.message : String(error);
          if (/401|403|PERMISSION_DENIED|API_KEY_INVALID/i.test(msg)) {
            throw new AppError(
              503,
              'AI_AUTH_ERROR',
              'Gemini API authentication failed. Verify GEMINI_API_KEY in Settings > Secrets.',
            );
          }
          const isModelNotFound = /404|NOT_FOUND/i.test(msg);
          const isTransient =
            /503|429|UNAVAILABLE|RESOURCE_EXHAUSTED|ECONNRESET|ETIMEDOUT|high demand/i.test(msg);
          if (!isModelNotFound && isTransient) {
            nextPassModels.push(model);
          }
        }
      }
      activeModels = nextPassModels;
    }

    const rawMessage = lastError instanceof Error ? lastError.message : String(lastError);
    console.error('[GeminiService] Upstream error', {
      model: this.modelName,
      message: rawMessage.slice(0, 500),
    });
    if (/401|403|PERMISSION_DENIED|API_KEY_INVALID/i.test(rawMessage)) {
      throw new AppError(
        503,
        'AI_AUTH_ERROR',
        'Gemini API authentication failed. Verify GEMINI_API_KEY in Settings > Secrets.',
      );
    }
    if (/429|RESOURCE_EXHAUSTED/i.test(rawMessage)) {
      throw new AppError(
        429,
        'AI_QUOTA_EXCEEDED',
        'Gemini API quota temporarily exceeded. Please wait a moment and try again.',
      );
    }
    if (/503|UNAVAILABLE|high demand/i.test(rawMessage)) {
      throw new AppError(
        503,
        'AI_TEMPORARILY_UNAVAILABLE',
        'Gemini AI is experiencing temporary high demand. Please retry in a few seconds.',
      );
    }
    if (/404|NOT_FOUND/i.test(rawMessage)) {
      throw new AppError(
        502,
        'AI_MODEL_NOT_FOUND',
        'Configured Gemini model is unavailable. Check GEMINI_MODEL configuration.',
      );
    }
    throw new AppError(
      502,
      'AI_UPSTREAM_ERROR',
      'AI synthesis service temporarily failed. Please retry shortly.',
    );
  }

  /** Translates a college topic into real-world production use cases and 3 career paths. */
  public async translateIndustryReality(input: DiscoverInput): Promise<DiscoverResponse> {
    const prompt = [
      `College Topic / Coursework: ${input.topic}`,
      `Student Context: ${input.currentSemester}`,
      `Target Engineering Domain: ${input.targetDomain}`,
      'Translate this topic out of textbook/LeetCode memorization into 3 production engineering use cases (e.g., API rate limiters, telemetry windows, cloud cost optimization, query planning).',
      'Then map exactly 3 career tracks using exact track labels: "Core Engineering", "High-Growth Product", and "Emerging AI/Systems", with realistic day-in-the-life tasks and Indian compensation bands.',
    ].join('\n');

    return this.generateJson<DiscoverResponse>(
      'You are a Principal Engineering Mentor in Bengaluru helping Indian engineering students escape blind LeetCode grinding and tutorial clones.',
      prompt,
      DISCOVER_SCHEMA,
    );
  }

  /** Builds a reverse-engineered 3-phase milestone roadmap. */
  public async generateReverseRoadmap(input: RoadmapInput): Promise<RoadmapResponse> {
    const prompt = [
      `Career Goal: ${input.goal}`,
      `Current Skills: ${input.currentSkills}`,
      `Weekly Commitment: ${input.weeklyHours} hours/week`,
      'Create 6 concrete milestones split across the 3 exact phases: "Foundations (The Why)", "Production Skills (The How)", and "Proof-of-Work (The Evidence)" (2 milestones per phase).',
      'Each milestone must have a unique id (m1..m6), an explicit production reason, and a verifiable engineering deliverable.',
    ].join('\n');

    return this.generateJson<RoadmapResponse>(
      'You are an Engineering Career Architect designing purpose-driven reverse roadmaps anchored in verifiable proof-of-work.',
      prompt,
      ROADMAP_SCHEMA,
    );
  }

  /** Provides dynamic milestone coaching for the Career Agent sidebar. */
  public async coachRoadmapStep(input: AgentCoachInput): Promise<AgentCoachResponse> {
    const prompt = [
      `Goal: ${input.goal}`,
      `Completed Milestones (${input.completedMilestones.length}): ${input.completedMilestones.join('; ') || 'None yet'}`,
      `Next Active Milestone: ${input.nextMilestone}`,
      `Student Question: ${input.question}`,
      'Deliver sharp, tactical next-step guidance adapted to what they already finished.',
    ].join('\n');

    return this.generateJson<AgentCoachResponse>(
      'You are HireReadyOS Coach, a blunt, practical Staff Engineer guiding students from passive learning to demonstrable artifacts.',
      prompt,
      AGENT_COACH_SCHEMA,
    );
  }

  /** Generates 3 non-clone industry-grade engineering project briefs. */
  public async generateAntiTutorialProjects(input: ProjectsInput): Promise<ProjectsResponse> {
    const prompt = [
      `Target Role: ${input.targetRole}`,
      `Core Stack: ${input.coreStack}`,
      `Experience Level: ${input.experienceLevel}`,
      'Explicitly list 4 banned tutorial clones (such as Netflix Clone, Spotify Clone, Todo App, Weather Dashboard).',
      'Generate 3 original Industry-Grade Problem Statements with real engineering constraints (concurrency, p99 latency, messy real-world data, backpressure), 2 concrete architectural trade-offs each, a hireability rubric, and the 20% custom engineering hook that AI boilerplate cannot fake.',
    ].join('\n');

    return this.generateJson<ProjectsResponse>(
      'You are a Hiring Bar Raiser rejecting generic tutorial clones and specifying production-grade engineering capstones.',
      prompt,
      PROJECTS_SCHEMA,
    );
  }

  /** Upgrades weak resume bullets into metric-driven redline diffs from pasted text or PDF. */
  public async performResumeSurgery(
    input: ResumeSurgeryInput,
    pdfData?: { base64: string; extractedText: string },
  ): Promise<ResumeSurgeryResponse> {
    const instruction =
      'You are a Senior Engineering Recruiter and Staff Reviewer performing Resume Surgery. Upgrade weak college project bullets into specific, metric-driven, production-framed engineering bullets without fabricating fake company employment. Identify exact missing skills for the target role.';

    const textPrompt = [
      `Target Role: ${input.targetRole}`,
      input.resumeText ? `Pasted Resume Content:\n${input.resumeText}` : '',
      pdfData?.extractedText ? `Extracted PDF Text Hint:\n${pdfData.extractedText}` : '',
      'Return 3-5 high-impact before/after redline bullet diffs and 4 missing skills prioritized as Critical, High, or Recommended.',
    ]
      .filter(Boolean)
      .join('\n\n');

    if (pdfData?.base64) {
      return this.generateJson<ResumeSurgeryResponse>(
        instruction,
        {
          parts: [
            {
              inlineData: {
                mimeType: 'application/pdf',
                data: pdfData.base64,
              },
            },
            { text: textPrompt },
          ],
        },
        RESUME_SURGERY_SCHEMA,
      );
    }

    return this.generateJson<ResumeSurgeryResponse>(instruction, textPrompt, RESUME_SURGERY_SCHEMA);
  }

  /** Generates 5 tough Hiring Jury cross-examination questions probing the 20% original engineering. */
  public async startHiringJury(input: JuryStartInput): Promise<JuryStartResponse> {
    const prompt = [
      `Project Title: ${input.projectTitle}`,
      `Claimed Tech Stack: ${input.claimedStack}`,
      `Project Description / README:\n${input.projectDescription}`,
      'Act as a 3-person skeptical hiring panel ("Tech Lead", "Security Engineer", "Engineering Director").',
      'Identify where AI scaffolding likely wrote 80% of boilerplate and pinpoint the 20% core engineering the student must defend.',
      'Generate exactly 5 tough questions (id q1..q5) probing: (1) 20% core custom logic, (2) 10k concurrent users bottleneck, (3) database indexing/transaction trade-offs, (4) threat model/auth/validation failure mode, and (5) failure recovery / observability.',
    ].join('\n\n');

    const result = await this.generateJson<JuryStartResponse>(
      'You are a strict Industry Hiring Jury testing whether an engineering candidate actually understands the system they claim to have built.',
      prompt,
      JURY_START_SCHEMA,
    );
    return {
      ...result,
      questions: Array.isArray(result.questions) ? result.questions.slice(0, 5) : [],
    };
  }

  /** Scores candidate defenses across Depth, Trade-off Reasoning, and Hireability. */
  public async evaluateHiringJury(input: JuryEvaluateInput): Promise<JuryEvaluationResponse> {
    const qaTranscript = input.qaPairs
      .map(
        (item, idx) =>
          `Q${idx + 1} [${item.panelist}]: ${item.question}\nCandidate Answer: ${item.answer}`,
      )
      .join('\n\n');

    const prompt = [
      `Project Title: ${input.projectTitle}`,
      `Project Context: ${input.projectDescription}`,
      `Defense Transcript:\n${qaTranscript}`,
      'Score strictly from 0 to 100 on depthOfUnderstanding, tradeoffReasoning, hireability, and overallScore.',
      'Be unforgiving of buzzword hand-waving, reward concrete failure-mode and complexity reasoning. Use verdictStatus: "Strong Hire" (>=80), "Conditional Pass" (60-79), or "Needs Deepening" (<60).',
    ].join('\n\n');

    return this.generateJson<JuryEvaluationResponse>(
      'You are a strict Industry Hiring Jury delivering an honest, evidence-based Hiring Verdict.',
      prompt,
      JURY_EVALUATE_SCHEMA,
    );
  }

  /** Generates readiness-gated hackathons, open-source targets, and internship/job roles. */
  public async recommendOpportunities(input: OpportunitiesInput): Promise<OpportunitiesResponse> {
    const prompt = [
      `Current Industry Readiness: ${input.readinessScore}%`,
      `Target Role: ${input.targetRole}`,
      `Primary Stack: ${input.primaryStack}`,
      `Completed HireReadyOS Modules: ${input.completedModulesCount}/8`,
      'Recommend 3 hackathon tracks (spanning 30%, 55%, 75% readiness gates), 3 open-source repository categories (spanning 20%, 45%, 70% gates), and 3 internship/job roles (spanning 40%, 65%, 85% gates) tailored to India & global remote engineering hiring.',
    ].join('\n');

    return this.generateJson<OpportunitiesResponse>(
      'You are an Engineering Placement & Open-Source Strategist matching verified readiness scores to high-signal opportunities.',
      prompt,
      OPPORTUNITIES_SCHEMA,
    );
  }
}
