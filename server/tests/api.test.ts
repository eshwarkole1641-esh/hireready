import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from '../src/app';
import { CacheService } from '../src/services/cacheService';
import type {
  AgentCoachResponse,
  AiExecutionService,
  CodeAuditResponse,
  DiscoverResponse,
  JuryEvaluationResponse,
  JuryStartResponse,
  OpportunitiesResponse,
  OutreachResponse,
  ProjectsResponse,
  ResumeSurgeryResponse,
  RoadmapResponse,
} from '../src/services/geminiService';

function createMockAiService(): AiExecutionService {
  return {
    translateIndustryReality: vi.fn(async (): Promise<DiscoverResponse> => ({
      topicSummary:
        'Sliding windows bound memory and compute per time window in streaming gateways.',
      blindGrindTrap: 'Memorizing LeetCode subarray sums without understanding token-bucket drift.',
      productionUseCases: [
        {
          companyContext: 'UPI Payment Gateway',
          systemProblem: 'Enforce 500 req/min per merchant API key across pods.',
          howTopicSolvesIt: 'Redis ZSET sliding window log trims expired timestamps in O(log N).',
          measurableImpact: 'Blocks burst abuse with < 2ms p99 overhead.',
        },
      ],
      careerPaths: [
        {
          track: 'Core Engineering',
          roleTitle: 'Backend Systems Engineer',
          dayInTheLife: ['Tune Redis Lua scripts', 'Debug p99 tail latency'],
          coreProductionSkills: ['Redis', 'Go/Node', 'PostgreSQL'],
          salaryBandIndia: '14-26 LPA',
        },
        {
          track: 'High-Growth Product',
          roleTitle: 'Product Infrastructure Engineer',
          dayInTheLife: ['Ship API quota dashboards', 'Monitor rate-limit false positives'],
          coreProductionSkills: ['TypeScript', 'Kafka', 'Prometheus'],
          salaryBandIndia: '12-22 LPA',
        },
        {
          track: 'Emerging AI/Systems',
          roleTitle: 'AI Gateway Platform Engineer',
          dayInTheLife: ['Meter LLM tokens per tenant', 'Implement streaming backpressure'],
          coreProductionSkills: ['Streaming SSE', 'Token Accounting', 'Kubernetes'],
          salaryBandIndia: '18-32 LPA',
        },
      ],
    })),
    generateReverseRoadmap: vi.fn(async (): Promise<RoadmapResponse> => ({
      goalSummary: 'Reverse-engineered path to Backend Software Engineer.',
      reverseStrategy:
        'Anchor fundamentals in production telemetry before building distributed proof.',
      milestones: [
        {
          id: 'm1',
          phase: 'Foundations (The Why)',
          title: 'Benchmark TCP & HTTP Connection Pooling',
          whyItMatters: 'Prevents port exhaustion under load.',
          actionableDeliverable: 'Load-test report comparing pooled vs unpooled clients.',
          estimatedHours: 6,
        },
        {
          id: 'm2',
          phase: 'Production Skills (The How)',
          title: 'Build Atomic Redis Rate Limiter',
          whyItMatters: 'Eliminates race conditions under concurrent requests.',
          actionableDeliverable: 'GitHub repo with Lua script tests.',
          estimatedHours: 10,
        },
        {
          id: 'm3',
          phase: 'Proof-of-Work (The Evidence)',
          title: 'Publish p99 Chaos Benchmark',
          whyItMatters: 'Proves real observability beyond happy-path demos.',
          actionableDeliverable: 'Grafana/k6 benchmark markdown report.',
          estimatedHours: 8,
        },
      ],
    })),
    coachRoadmapStep: vi.fn(async (): Promise<AgentCoachResponse> => ({
      statusHeadline: 'Ready for atomic concurrency verification',
      tacticalAdvice: 'Add a concurrent k6 script firing 200 simultaneous requests.',
      verificationChecklist: ['Zero race leaks', 'Document p95/p99 latency'],
      recommendedMicroTask: 'Write a 30-line Vitest concurrency race test.',
    })),
    generateAntiTutorialProjects: vi.fn(async (): Promise<ProjectsResponse> => ({
      bannedClones: ['Netflix Clone', 'Spotify UI', 'To-Do App', 'Weather Dashboard'],
      projects: [
        {
          title: 'Idempotent Webhook Ingestion Engine',
          problemStatement: 'Handle out-of-order payment webhooks at 1,000 events/sec.',
          engineeringConstraints: ['p99 < 40ms', 'Exactly-once side effects'],
          architecturalTradeoffs: [
            {
              decision: 'Deduplication Store',
              optionA: 'PostgreSQL unique index',
              optionB: 'Redis TTL + Postgres fallback',
              recommendedChoice: 'Redis hot key + Postgres unique constraint',
            },
          ],
          hireabilityRubric: ['Dead-letter retry queue', 'Load test artifact'],
          twentyPercentOriginalityHook:
            'Custom exponential jitter scheduler with poison-pill isolation.',
        },
      ],
    })),
    performResumeSurgery: vi.fn(async (): Promise<ResumeSurgeryResponse> => ({
      roleFitSummary: 'Strong stack match; project bullets currently read like tutorials.',
      atsImpactDelta: '+42% technical specificity',
      bulletDiffs: [
        {
          section: 'Projects',
          beforeWeak: 'Built a To-Do app in JavaScript with localStorage.',
          afterMetricDriven:
            'Engineered an offline-first task sync engine with optimistic CRDT conflict resolution and sub-15ms IndexedDB reads.',
          engineeringRationale:
            'Replaces generic CRUD phrasing with verifiable systems primitives.',
        },
      ],
      missingSkills: [
        {
          skill: 'PostgreSQL Query Plan Tuning',
          priority: 'Critical',
          howToProveIt: 'Include EXPLAIN ANALYZE before/after timings in README.',
        },
      ],
    })),
    startHiringJury: vi.fn(async (): Promise<JuryStartResponse> => ({
      panelBriefing: 'Panel focused on Redis atomicity and Postgres bottlenecking.',
      suspectedAiBoilerplate: 'Express route scaffolding and boilerplate Dockerfile.',
      twentyPercentFocus: 'Lua script atomicity and clock-skew handling.',
      questions: [
        {
          id: 'q1',
          panelist: 'Tech Lead',
          focusArea: '10k Concurrency',
          question: 'How do you prevent race conditions between GET and INCR at 10k req/s?',
          whatJuryListensFor: 'Atomic Redis Lua script or MULTI/EXEC semantics.',
        },
      ],
    })),
    evaluateHiringJury: vi.fn(async (): Promise<JuryEvaluationResponse> => ({
      scores: {
        depthOfUnderstanding: 84,
        tradeoffReasoning: 80,
        hireability: 82,
        overallScore: 82,
      },
      verdictStatus: 'Strong Hire',
      panelistFeedback: [
        {
          panelist: 'Tech Lead',
          critique: 'Quantify failover latency when Redis primary restarts.',
          strengthNoted: 'Clear explanation of atomic Lua execution.',
        },
      ],
      redFlagsDetected: ['None critical; add circuit-breaker fallback metrics.'],
      actionableNextSteps: ['Benchmark Redis cluster failover recovery time.'],
      verdictSummary: 'Candidate demonstrates authentic ownership of the critical 20% logic.',
    })),
    recommendOpportunities: vi.fn(async (): Promise<OpportunitiesResponse> => ({
      readinessInterpretation: 'Ready for hackathons and startup internships.',
      hackathonTracks: [
        {
          name: 'FinTech Reliability Track',
          theme: 'Idempotent Payment Infrastructure',
          requiredReadiness: 35,
          winningAngle: 'Live chaos fault-injection demo.',
        },
      ],
      openSourceTargets: [
        {
          repoCategory: 'Node/TypeScript API Gateways',
          contributionType: 'Rate-limiter adapter tests',
          requiredReadiness: 20,
          whyHiringManagersCare: 'Shows ability to read unfamiliar production codebases.',
        },
      ],
      targetRoles: [
        {
          roleTitle: 'Backend Engineering Intern',
          companyTier: 'Series A/B Product Startups',
          requiredReadiness: 60,
          keyProofRequired: 'Deployed service with load-test benchmarks.',
        },
      ],
    })),
    auditCodeProof: vi.fn(async (): Promise<CodeAuditResponse> => ({
      overallScore: 88,
      verdictLabel: 'Solid Foundation — Needs Concurrency Guard',
      summary: 'Clean TypeScript middleware; non-atomic GET+INCR introduces a race hazard.',
      metrics: {
        codeQuality: 86,
        securityHygiene: 92,
        testingRigor: 78,
        architectureDepth: 90,
        aiOriginality: 94,
      },
      topFindings: [
        {
          category: 'Concurrency',
          severity: 'Critical',
          issue: 'Non-atomic Redis GET followed by INCR drops quota enforcement under load.',
          concreteFix: 'Combine check and increment inside a single Redis Lua script.',
          codePatch: 'local count = redis.call("INCR", KEYS[1])\nreturn count <= tonumber(ARGV[1])',
        },
      ],
      readmeUpgradeSummary: 'Document p99 benchmark under 500 concurrent clients.',
      juryDefenseHook: 'Redis Lua atomicity vs. optimistic transaction retry.',
    })),
    generateOutreachRecovery: vi.fn(async (): Promise<OutreachResponse> => ({
      strategySummary: 'Lead directly with your p99 rate-limiter benchmark.',
      primaryMessage: {
        subject: 'Backend Intern · Built atomic Redis rate limiter (sub-2ms p99)',
        body: 'Hi team, I built an atomic Lua sliding-window limiter benchmarked at 1k req/s...',
        followUpAfterDays: 4,
      },
      alternateLinkedInNote:
        'Hi! Built an atomic Redis rate limiter (2ms p99) and admire your API infra.',
      rejectionDiagnosis: {
        likelyRootCause: 'Generic project descriptions without concurrency/testing proof.',
        gapsIdentified: ['Missing k6 load test numbers'],
        recovery72HrPlan: ['Add load benchmark table to README', 'Write 5 Vitest race tests'],
      },
      doNotSayWarnings: ['Avoid "I am passionate and a quick learner" without metrics.'],
    })),
  };
}

describe('HireReadyOS API Integration Tests', () => {
  it('returns 200 on /api/health and caches identical /api/discover calls', async () => {
    const aiService = createMockAiService();
    const cacheService = new CacheService(300);
    const app = createApp({ aiService, cacheService, rateLimitMax: 50 });

    const health = await request(app).get('/api/health');
    expect(health.status).toBe(200);
    expect(health.body.status).toBe('ok');

    const payload = {
      topic: 'Arrays & Sliding Window',
      currentSemester: '6th Sem',
      targetDomain: 'Backend',
    };

    const first = await request(app).post('/api/discover').send(payload);
    expect(first.status).toBe(200);
    expect(first.body.cached).toBe(false);
    expect(first.body.data.productionUseCases).toHaveLength(1);

    const second = await request(app).post('/api/discover').send(payload);
    expect(second.status).toBe(200);
    expect(second.body.cached).toBe(true);
    expect(aiService.translateIndustryReality).toHaveBeenCalledTimes(1);
  });

  it('serves all remaining AI endpoints cleanly with 200 status', async () => {
    const aiService = createMockAiService();
    const app = createApp({ aiService, cacheService: new CacheService(300), rateLimitMax: 50 });

    const roadmapRes = await request(app).post('/api/roadmap').send({
      goal: 'Backend Engineer',
      currentSkills: 'TypeScript, Node.js',
      weeklyHours: 12,
    });
    expect(roadmapRes.status).toBe(200);
    expect(roadmapRes.body.data.milestones).toHaveLength(3);

    const coachRes = await request(app)
      .post('/api/agent-coach')
      .send({
        goal: 'Backend Engineer',
        completedMilestones: ['Benchmark TCP'],
        nextMilestone: 'Build Atomic Redis Rate Limiter',
      });
    expect(coachRes.status).toBe(200);

    const projectsRes = await request(app).post('/api/projects').send({
      targetRole: 'Backend Engineer',
      coreStack: 'Node.js, Redis',
    });
    expect(projectsRes.status).toBe(200);
    expect(projectsRes.body.data.bannedClones).toContain('Netflix Clone');

    const resumeRes = await request(app).post('/api/resume-surgery').send({
      resumeText: 'Built a To-Do app in JavaScript with localStorage.',
      targetRole: 'Backend Engineer',
    });
    expect(resumeRes.status).toBe(200);
    expect(resumeRes.body.data.bulletDiffs).toHaveLength(1);

    const juryStartRes = await request(app).post('/api/jury/start').send({
      projectTitle: 'Rate Limiter',
      projectDescription: 'Distributed sliding window rate limiter backed by Redis Lua scripts.',
      claimedStack: 'Node.js, Redis',
    });
    expect(juryStartRes.status).toBe(200);

    const juryEvalRes = await request(app)
      .post('/api/jury/evaluate')
      .send({
        projectTitle: 'Rate Limiter',
        projectDescription: 'Distributed sliding window rate limiter backed by Redis Lua scripts.',
        qaPairs: [
          {
            panelist: 'Tech Lead',
            question: 'How do you prevent race conditions?',
            answer: 'We execute an atomic Redis Lua script for read-trim-write in one step.',
          },
        ],
      });
    expect(juryEvalRes.status).toBe(200);
    expect(juryEvalRes.body.data.verdictStatus).toBe('Strong Hire');

    const oppRes = await request(app).post('/api/opportunities').send({
      readinessScore: 72,
      targetRole: 'Backend Engineer',
      primaryStack: 'Node.js, Redis',
      completedModulesCount: 6,
    });
    expect(oppRes.status).toBe(200);
  });

  it('validates multipart PDF uploads and rejects invalid PDFs with 400', async () => {
    const aiService = createMockAiService();
    const app = createApp({ aiService, cacheService: new CacheService(300), rateLimitMax: 50 });

    const validPdf = Buffer.from('%PDF-1.4\n(Node.js Backend Project)\n%%EOF');
    const okRes = await request(app)
      .post('/api/resume-surgery')
      .field('targetRole', 'Backend Engineer')
      .attach('resumePdf', validPdf, { filename: 'resume.pdf', contentType: 'application/pdf' });
    expect(okRes.status).toBe(200);

    const badPdf = Buffer.from('NOT-A-PDF-HEADER');
    const errRes = await request(app)
      .post('/api/resume-surgery')
      .field('targetRole', 'Backend Engineer')
      .attach('resumePdf', badPdf, { filename: 'fake.pdf', contentType: 'application/pdf' });
    expect(errRes.status).toBe(400);
    expect(errRes.body.error.code).toBe('INVALID_PDF');
  });

  it('returns 400 on Zod validation failures and 413 on payloads > 50KB', async () => {
    const aiService = createMockAiService();
    const app = createApp({ aiService, cacheService: new CacheService(300), rateLimitMax: 50 });

    const badValidation = await request(app).post('/api/discover').send({ topic: '' });
    expect(badValidation.status).toBe(400);
    expect(badValidation.body.error.code).toBe('VALIDATION_ERROR');

    const oversized = await request(app)
      .post('/api/discover')
      .send({ topic: 'A'.repeat(55 * 1024) });
    expect(oversized.status).toBe(413);
    expect(oversized.body.error.code).toBe('PAYLOAD_TOO_LARGE');
  });

  it('enforces 429 rate-limit behavior after exceeding allowed requests', async () => {
    const aiService = createMockAiService();
    const app = createApp({ aiService, cacheService: new CacheService(300), rateLimitMax: 2 });

    const body = { topic: 'SQL Joins' };
    const r1 = await request(app).post('/api/discover').send(body);
    const r2 = await request(app).post('/api/discover').send(body);
    const r3 = await request(app).post('/api/discover').send(body);

    expect(r1.status).toBe(200);
    expect(r2.status).toBe(200);
    expect(r3.status).toBe(429);
    expect(r3.body.error.code).toBe('RATE_LIMIT_EXCEEDED');
  });

  it('allows same-origin Cloud Run requests and rejects untrusted cross-origin requests', async () => {
    const aiService = createMockAiService();
    const app = createApp({ aiService, cacheService: new CacheService(300), rateLimitMax: 50 });

    const sameOriginRes = await request(app)
      .post('/api/discover')
      .set('Host', 'hirereadyos-prod.a.run.app')
      .set('Origin', 'https://hirereadyos-prod.a.run.app')
      .send({ topic: 'SQL Joins' });
    expect(sameOriginRes.status).toBe(200);

    const crossOriginRes = await request(app)
      .post('/api/discover')
      .set('Host', 'hirereadyos-prod.a.run.app')
      .set('Origin', 'https://untrusted-app.run.app')
      .send({ topic: 'SQL Joins' });

    expect(crossOriginRes.status).toBe(403);
    expect(crossOriginRes.body.error.code).toBe('CORS_FORBIDDEN');
  });

  it('supports /api/code-audit and /api/outreach with caching and rejects invalid GitHub URLs', async () => {
    const aiService = createMockAiService();
    const app = createApp({ aiService, cacheService: new CacheService(300), rateLimitMax: 50 });

    const auditPayload = {
      codeOrReadme:
        'export async function checkLimit(redis: any, key: string) { const n = await redis.get(key); return Number(n) < 10; }',
      targetRole: 'Backend Engineer',
      claimedStack: 'TypeScript, Redis',
    };

    const firstAudit = await request(app).post('/api/code-audit').send(auditPayload);
    expect(firstAudit.status).toBe(200);
    expect(firstAudit.body.cached).toBe(false);
    expect(firstAudit.body.data.overallScore).toBe(88);
    expect(firstAudit.body.data.metrics.codeQuality).toBe(86);

    const secondAudit = await request(app).post('/api/code-audit').send(auditPayload);
    expect(secondAudit.status).toBe(200);
    expect(secondAudit.body.cached).toBe(true);
    expect(aiService.auditCodeProof).toHaveBeenCalledTimes(1);

    const badRepoRes = await request(app).post('/api/code-audit').send({
      repoUrl: 'http://127.0.0.1:8080/internal/secret-repo',
      targetRole: 'Backend Engineer',
    });
    expect(badRepoRes.status).toBe(400);
    expect(badRepoRes.body.error.code).toBe('INVALID_GITHUB_URL');

    const outreachPayload = {
      mode: 'rejectionRecovery',
      targetRole: 'Backend Engineer Intern',
      targetCompany: 'Razorpay',
      companyTier: 'High-Growth Scaleup',
      proofHighlight: 'Engineered atomic Redis Lua rate limiter with p99 < 2ms under 1k req/s.',
      rejectionContext: 'Rejected after resume screen.',
    };

    const firstOutreach = await request(app).post('/api/outreach').send(outreachPayload);
    expect(firstOutreach.status).toBe(200);
    expect(firstOutreach.body.cached).toBe(false);
    expect(firstOutreach.body.data.rejectionDiagnosis.gapsIdentified).toHaveLength(1);

    const secondOutreach = await request(app).post('/api/outreach').send(outreachPayload);
    expect(secondOutreach.status).toBe(200);
    expect(secondOutreach.body.cached).toBe(true);
    expect(aiService.generateOutreachRecovery).toHaveBeenCalledTimes(1);
  });
});
