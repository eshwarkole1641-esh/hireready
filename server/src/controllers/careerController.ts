import { NextFunction, Request, Response } from 'express';
import { ZodType } from 'zod';
import { AppError } from '../middleware/errorMiddleware';
import {
  agentCoachSchema,
  codeAuditSchema,
  discoverSchema,
  juryEvaluateSchema,
  juryStartSchema,
  opportunitiesSchema,
  outreachSchema,
  projectsSchema,
  resumeSurgerySchema,
  roadmapSchema,
} from '../schemas/careerSchemas';
import { CacheService } from '../services/cacheService';
import type { AiExecutionService } from '../services/geminiService';
import { fetchPublicRepoEvidence } from '../services/githubAuditService';
import { validateAndExtractPdf } from '../services/pdfService';

/**
 * Controller handling all HireReadyOS API endpoints with Zod validation, SHA-256 caching, and AI delegation.
 */
export class CareerController {
  constructor(
    private readonly aiService: AiExecutionService,
    private readonly cache: CacheService,
  ) {}

  /** Shared cache-through handler reducing controller duplication across standard JSON endpoints. */
  private async handleCachedPost<TInput, TResult>(
    req: Request,
    res: Response,
    next: NextFunction,
    namespace: string,
    schema: ZodType<TInput>,
    executor: (input: TInput) => Promise<TResult>,
  ): Promise<void> {
    try {
      const input = schema.parse(req.body);
      const cacheKey = this.cache.buildKey(namespace, input);
      const cached = this.cache.get<TResult>(cacheKey);
      if (cached) {
        res.status(200).json({ data: cached, cached: true, cacheKey });
        return;
      }
      const data = await executor(input);
      this.cache.set(cacheKey, data);
      res.status(200).json({ data, cached: false, cacheKey });
    } catch (error) {
      next(error);
    }
  }

  /** GET /api/health - Returns server liveness and cache statistics. */
  public health = (_req: Request, res: Response): void => {
    res.status(200).json({
      status: 'ok',
      service: 'hirereadyos-api',
      cache: this.cache.getStats(),
      timestamp: new Date().toISOString(),
    });
  };

  /** POST /api/discover - Module 1: Industry Reality Translator. */
  public discover = (req: Request, res: Response, next: NextFunction): Promise<void> =>
    this.handleCachedPost(req, res, next, 'discover', discoverSchema, (input) =>
      this.aiService.translateIndustryReality(input),
    );

  /** POST /api/roadmap - Modules 2 & 3: Purpose-Driven Reverse Roadmap. */
  public roadmap = (req: Request, res: Response, next: NextFunction): Promise<void> =>
    this.handleCachedPost(req, res, next, 'roadmap', roadmapSchema, (input) =>
      this.aiService.generateReverseRoadmap(input),
    );

  /** POST /api/agent-coach - Module 3: Dynamic Roadmap Sidebar Coach. */
  public agentCoach = (req: Request, res: Response, next: NextFunction): Promise<void> =>
    this.handleCachedPost(req, res, next, 'agent-coach', agentCoachSchema, (input) =>
      this.aiService.coachRoadmapStep(input),
    );

  /** POST /api/projects - Module 4: Anti-Tutorial Project Generator. */
  public projects = (req: Request, res: Response, next: NextFunction): Promise<void> =>
    this.handleCachedPost(req, res, next, 'projects', projectsSchema, (input) =>
      this.aiService.generateAntiTutorialProjects(input),
    );

  /** POST /api/resume-surgery - Module 5: Resume Surgery Before/After Redline Diff (text or PDF). */
  public resumeSurgery = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = resumeSurgerySchema.parse(req.body);
      let pdfData: { base64: string; extractedText: string } | undefined;
      let pdfHashHint = '';

      if (req.file) {
        try {
          const validatedPdf = validateAndExtractPdf(req.file);
          pdfData = {
            base64: validatedPdf.buffer.toString('base64'),
            extractedText: validatedPdf.extractedText,
          };
          pdfHashHint = `${validatedPdf.sizeBytes}:${validatedPdf.extractedText.slice(0, 120)}`;
        } catch (pdfErr) {
          throw new AppError(
            400,
            'INVALID_PDF',
            pdfErr instanceof Error ? pdfErr.message : 'Invalid PDF upload.',
          );
        }
      }

      if (!parsed.resumeText && !pdfData) {
        throw new AppError(
          400,
          'VALIDATION_ERROR',
          'Provide either resume text or a valid PDF resume file (<= 50KB).',
        );
      }

      const cacheKey = this.cache.buildKey('resume-surgery', {
        ...parsed,
        pdfHashHint,
      });
      const cached = this.cache.get(cacheKey);
      if (cached) {
        res.status(200).json({ data: cached, cached: true, cacheKey });
        return;
      }
      const data = await this.aiService.performResumeSurgery(parsed, pdfData);
      this.cache.set(cacheKey, data);
      res.status(200).json({ data, cached: false, cacheKey });
    } catch (error) {
      next(error);
    }
  };

  /** POST /api/jury/start - Module 6: Hiring Jury 5-Question Panel Generation. */
  public juryStart = (req: Request, res: Response, next: NextFunction): Promise<void> =>
    this.handleCachedPost(req, res, next, 'jury-start', juryStartSchema, (input) =>
      this.aiService.startHiringJury(input),
    );

  /** POST /api/jury/evaluate - Module 6: Hiring Jury Verdict Scoring. */
  public juryEvaluate = (req: Request, res: Response, next: NextFunction): Promise<void> =>
    this.handleCachedPost(req, res, next, 'jury-evaluate', juryEvaluateSchema, (input) =>
      this.aiService.evaluateHiringJury(input),
    );

  /** POST /api/opportunities - Modules 7 & 8: Readiness-Gated Action Hub. */
  public opportunities = (req: Request, res: Response, next: NextFunction): Promise<void> =>
    this.handleCachedPost(req, res, next, 'opportunities', opportunitiesSchema, (input) =>
      this.aiService.recommendOpportunities(input),
    );

  /** POST /api/code-audit - Code Proof Lab: Public GitHub Repository & Snippet Auditor. */
  public codeAudit = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const input = codeAuditSchema.parse(req.body);
      const repoEvidence = input.repoUrl ? await fetchPublicRepoEvidence(input.repoUrl) : undefined;

      const cachePayload = {
        ...input,
        repoHashHint: repoEvidence
          ? `${repoEvidence.owner}/${repoEvidence.repo}:${repoEvidence.readmeExcerpt.slice(0, 120)}`
          : '',
      };
      const cacheKey = this.cache.buildKey('code-audit', cachePayload);
      const cached = this.cache.get(cacheKey);
      if (cached) {
        res.status(200).json({ data: cached, cached: true, cacheKey });
        return;
      }

      const data = await this.aiService.auditCodeProof(input, repoEvidence);
      const responsePayload = { ...data, repoMeta: repoEvidence };
      this.cache.set(cacheKey, responsePayload);
      res.status(200).json({ data: responsePayload, cached: false, cacheKey });
    } catch (error) {
      next(error);
    }
  };

  /** POST /api/outreach - Outreach, Referral & Rejection Recovery Studio. */
  public outreach = (req: Request, res: Response, next: NextFunction): Promise<void> =>
    this.handleCachedPost(req, res, next, 'outreach', outreachSchema, (input) =>
      this.aiService.generateOutreachRecovery(input),
    );
}
