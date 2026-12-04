import { Schema, Type } from '@google/genai';

/** Structured Gemini schema for Module 1: Industry Reality Translator. */
export const DISCOVER_SCHEMA: Schema = {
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

/** Structured Gemini schema for Modules 2 & 3: Purpose-Driven Reverse Roadmap. */
export const ROADMAP_SCHEMA: Schema = {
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

/** Structured Gemini schema for Module 3: Dynamic AI Career Agent sidebar. */
export const AGENT_COACH_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    statusHeadline: { type: Type.STRING },
    tacticalAdvice: { type: Type.STRING },
    verificationChecklist: { type: Type.ARRAY, items: { type: Type.STRING } },
    recommendedMicroTask: { type: Type.STRING },
  },
  required: ['statusHeadline', 'tacticalAdvice', 'verificationChecklist', 'recommendedMicroTask'],
};

/** Structured Gemini schema for Module 4: Anti-Tutorial Project Generator. */
export const PROJECTS_SCHEMA: Schema = {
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

/** Structured Gemini schema for Module 5: Resume Surgery Redline Diff. */
export const RESUME_SURGERY_SCHEMA: Schema = {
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

/** Structured Gemini schema for Module 6: Hiring Jury cross-examination start. */
export const JURY_START_SCHEMA: Schema = {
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

/** Structured Gemini schema for Module 6: Hiring Jury Verdict evaluation. */
export const JURY_EVALUATE_SCHEMA: Schema = {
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

/** Structured Gemini schema for Modules 7 & 8: Readiness-Gated Opportunities. */
export const OPPORTUNITIES_SCHEMA: Schema = {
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

/** Structured Gemini schema for Code Proof Lab: GitHub Repo & Code Quality Auditor. */
export const CODE_AUDIT_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    overallScore: { type: Type.INTEGER },
    verdictLabel: { type: Type.STRING },
    summary: { type: Type.STRING },
    metrics: {
      type: Type.OBJECT,
      properties: {
        codeQuality: { type: Type.INTEGER },
        securityHygiene: { type: Type.INTEGER },
        testingRigor: { type: Type.INTEGER },
        architectureDepth: { type: Type.INTEGER },
        aiOriginality: { type: Type.INTEGER },
      },
      required: [
        'codeQuality',
        'securityHygiene',
        'testingRigor',
        'architectureDepth',
        'aiOriginality',
      ],
    },
    topFindings: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          category: { type: Type.STRING },
          severity: { type: Type.STRING },
          issue: { type: Type.STRING },
          concreteFix: { type: Type.STRING },
          codePatch: { type: Type.STRING },
        },
        required: ['category', 'severity', 'issue', 'concreteFix', 'codePatch'],
      },
    },
    readmeUpgradeSummary: { type: Type.STRING },
    juryDefenseHook: { type: Type.STRING },
  },
  required: [
    'overallScore',
    'verdictLabel',
    'summary',
    'metrics',
    'topFindings',
    'readmeUpgradeSummary',
    'juryDefenseHook',
  ],
};

/** Structured Gemini schema for Outreach & Rejection Recovery Studio. */
export const OUTREACH_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    strategySummary: { type: Type.STRING },
    primaryMessage: {
      type: Type.OBJECT,
      properties: {
        subject: { type: Type.STRING },
        body: { type: Type.STRING },
        followUpAfterDays: { type: Type.INTEGER },
      },
      required: ['subject', 'body', 'followUpAfterDays'],
    },
    alternateLinkedInNote: { type: Type.STRING },
    rejectionDiagnosis: {
      type: Type.OBJECT,
      properties: {
        likelyRootCause: { type: Type.STRING },
        gapsIdentified: { type: Type.ARRAY, items: { type: Type.STRING } },
        recovery72HrPlan: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
      required: ['likelyRootCause', 'gapsIdentified', 'recovery72HrPlan'],
    },
    doNotSayWarnings: { type: Type.ARRAY, items: { type: Type.STRING } },
  },
  required: [
    'strategySummary',
    'primaryMessage',
    'alternateLinkedInNote',
    'rejectionDiagnosis',
    'doNotSayWarnings',
  ],
};
