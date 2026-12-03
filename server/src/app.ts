import compression from 'compression';
import cors from 'cors';
import express, { Express } from 'express';
import helmet from 'helmet';
import { CareerController } from './controllers/careerController';
import {
  AppError,
  errorHandler,
  notFoundHandler,
  payloadSizeGuard,
} from './middleware/errorMiddleware';
import { createApiRateLimiter } from './middleware/rateLimitMiddleware';
import { createCareerRouter } from './routes/careerRoutes';
import { CacheService } from './services/cacheService';
import { AiExecutionService, GeminiService } from './services/geminiService';

export interface CreateAppOptions {
  aiService?: AiExecutionService;
  cacheService?: CacheService;
  rateLimitMax?: number;
}

/**
 * Builds and configures the Express application with security headers, CORS, compression,
 * rate limiting, payload size guards, CareerOS API routes, and centralized error handling.
 */
export function createApp(options: CreateAppOptions = {}): Express {
  const app = express();
  const isProd = process.env.NODE_ENV === 'production';

  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginEmbedderPolicy: false,
      frameguard: false,
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: isProd ? ["'self'"] : ["'self'", "'unsafe-inline'", "'unsafe-eval'"],
          styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
          fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
          imgSrc: ["'self'", 'data:', 'blob:'],
          connectSrc: ["'self'"],
          frameAncestors: ["'self'", 'https://aistudio.google.com', 'https://*.google.com'],
          objectSrc: ["'none'"],
          baseUri: ["'self'"],
          upgradeInsecureRequests: isProd ? [] : null,
        },
      },
    }),
  );

  const envOrigins = (process.env.ALLOWED_ORIGIN || '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  const allowedOrigins = new Set<string>([
    'http://localhost:3000',
    'http://localhost:8080',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:8080',
    ...(process.env.APP_URL ? [process.env.APP_URL.trim()] : []),
    ...envOrigins,
  ]);

  app.use((req, res, next) => {
    const requestHost = (req.get('x-forwarded-host') || req.get('host') || '').split(',')[0].trim();
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.has(origin)) {
          return callback(null, true);
        }
        try {
          const originHost = new URL(origin).host;
          if (requestHost && originHost === requestHost) {
            return callback(null, true);
          }
        } catch {
          // Invalid Origin header falls through to 403 rejection
        }
        return callback(new AppError(403, 'CORS_FORBIDDEN', 'Origin not allowed by CORS policy.'));
      },
      methods: ['GET', 'POST', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Accept'],
      maxAge: 600,
    })(req, res, next);
  });

  app.use(compression());
  app.use('/api', payloadSizeGuard);
  app.use(express.json({ limit: '50kb' }));
  app.use(express.urlencoded({ extended: false, limit: '50kb' }));
  app.use('/api', createApiRateLimiter(options.rateLimitMax ?? 60));

  const aiService = options.aiService ?? new GeminiService();
  const cacheService = options.cacheService ?? new CacheService();
  const controller = new CareerController(aiService, cacheService);

  app.use('/api', createCareerRouter(controller));
  app.use('/api', notFoundHandler);
  app.use(errorHandler);

  return app;
}
