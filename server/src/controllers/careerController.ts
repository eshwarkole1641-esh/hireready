import { NextFunction, Request, Response } from 'express';
import { AppError } from '../middleware/errorMiddleware';
import {
  agentCoachSchema,
  discoverSchema,
  juryEvaluateSchema,
  juryStartSchema,
  opportunitiesSchema,
  projectsSchema,
  resumeSurgerySchema,
  roadmapSchema,
} from '../schemas/careerSchemas';
import { CacheService } from '../services/cacheService';
import type { AiExecutionService } from '../services/geminiService';
import { validateAndExtractPdf } from '../services/pdfService';

/**
 * Controller handling all HireReadyOS API endpoints with Zod validation, SHA-256 caching, and AI delegation.
 */
export class CareerController {
  constructor(
    private readonly aiService: AiExecutionService,
    private readonly cache: CacheService,
  ) {}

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
  public discover = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const input = discoverSchema.parse(req.body);
      const cacheKey = this.cache.buildKey('discover', input);
      const cached = this.cache.get(cacheKey);
      if (cached) {
        res.status(200).json({ data: cached, cached: true, cacheKey });
        return;
      }
      const data = await this.aiService.translateIndustryReality(input);
      this.cache.set(cacheKey, data);
      res.status(200).json({ data, cached: false, cacheKey });
    } catch (error) {
      next(error);
    }
  };

  /** POST /api/roadmap - Modules 2 & 3: Purpose-Driven Reverse Roadmap. */
  public roadmap = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const input = roadmapSchema.parse(req.body);
      const cacheKey = this.cache.buildKey('roadmap', input);
      const cached = this.cache.get(cacheKey);
      if (cached) {
        res.status(200).json({ data: cached, cached: true, cacheKey });
        return;
      }
      const data = await this.aiService.generateReverseRoadmap(input);
      this.cache.set(cacheKey, data);
      res.status(200).json({ data, cached: false, cacheKey });
    } catch (error) {
      next(error);
    }
  };

  /** POST /api/agent-coach - Module 3: Dynamic Roadmap Sidebar Coach. */
  public agentCoach = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const input = agentCoachSchema.parse(req.body);
      const cacheKey = this.cache.buildKey('agent-coach', input);
      const cached = this.cache.get(cacheKey);
      if (cached) {
        res.status(200).json({ data: cached, cached: true, cacheKey });
        return;
      }
      const data = await this.aiService.coachRoadmapStep(input);
      this.cache.set(cacheKey, data);
      res.status(200).json({ data, cached: false, cacheKey });
    } catch (error) {
      next(error);
    }
  };

  /** POST /api/projects - Module 4: Anti-Tutorial Project Generator. */
  public projects = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const input = projectsSchema.parse(req.body);
      const cacheKey = this.cache.buildKey('projects', input);
      const cached = this.cache.get(cacheKey);
      if (cached) {
        res.status(200).json({ data: cached, cached: true, cacheKey });
        return;
      }
      const data = await this.aiService.generateAntiTutorialProjects(input);
      this.cache.set(cacheKey, data);
      res.status(200).json({ data, cached: false, cacheKey });
    } catch (error) {
      next(error);
    }
  };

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
  public juryStart = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const input = juryStartSchema.parse(req.body);
      const cacheKey = this.cache.buildKey('jury-start', input);
      const cached = this.cache.get(cacheKey);
      if (cached) {
        res.status(200).json({ data: cached, cached: true, cacheKey });
        return;
      }
      const data = await this.aiService.startHiringJury(input);
      this.cache.set(cacheKey, data);
      res.status(200).json({ data, cached: false, cacheKey });
    } catch (error) {
      next(error);
    }
  };

  /** POST /api/jury/evaluate - Module 6: Hiring Jury Verdict Scoring. */
  public juryEvaluate = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const input = juryEvaluateSchema.parse(req.body);
      const cacheKey = this.cache.buildKey('jury-evaluate', input);
      const cached = this.cache.get(cacheKey);
      if (cached) {
        res.status(200).json({ data: cached, cached: true, cacheKey });
        return;
      }
      const data = await this.aiService.evaluateHiringJury(input);
      this.cache.set(cacheKey, data);
      res.status(200).json({ data, cached: false, cacheKey });
    } catch (error) {
      next(error);
    }
  };

  /** POST /api/opportunities - Modules 7 & 8: Readiness-Gated Action Hub. */
  public opportunities = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const input = opportunitiesSchema.parse(req.body);
      const cacheKey = this.cache.buildKey('opportunities', input);
      const cached = this.cache.get(cacheKey);
      if (cached) {
        res.status(200).json({ data: cached, cached: true, cacheKey });
        return;
      }
      const data = await this.aiService.recommendOpportunities(input);
      this.cache.set(cacheKey, data);
      res.status(200).json({ data, cached: false, cacheKey });
    } catch (error) {
      next(error);
    }
  };
}
