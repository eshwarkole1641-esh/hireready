import { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { ZodError } from 'zod';
import { MAX_PAYLOAD_BYTES } from '../schemas/careerSchemas';

/**
 * Custom application error carrying an HTTP status code and machine-readable error code.
 */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(statusCode: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

/**
 * Rejects requests whose declared Content-Length exceeds 50KB (excluding multipart PDF route handled by Multer).
 */
export function payloadSizeGuard(req: Request, _res: Response, next: NextFunction): void {
  const contentType = req.headers['content-type'] || '';
  if (contentType.includes('multipart/form-data')) {
    return next();
  }
  const contentLength = Number(req.headers['content-length'] || 0);
  if (Number.isFinite(contentLength) && contentLength > MAX_PAYLOAD_BYTES) {
    return next(
      new AppError(
        413,
        'PAYLOAD_TOO_LARGE',
        `Request payload exceeds the ${MAX_PAYLOAD_BYTES / 1024}KB security limit.`,
      ),
    );
  }
  next();
}

/**
 * Handles unmatched `/api/*` routes with a structured 404 JSON payload.
 */
export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new AppError(404, 'NOT_FOUND', `Endpoint ${req.method} ${req.originalUrl} does not exist.`));
}

/**
 * Centralized Express error-handling middleware translating Zod, Multer, body-parser, and AppErrors into safe JSON responses.
 */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
      },
    });
    return;
  }

  if (err instanceof ZodError) {
    res.status(400).json({
      error: {
        code: 'VALIDATION_ERROR',
        message: err.issues[0]?.message || 'Request validation failed.',
        details: err.issues.map((issue) => ({
          path: issue.path.join('.'),
          message: issue.message,
        })),
      },
    });
    return;
  }

  if (err instanceof multer.MulterError) {
    const status = err.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    res.status(status).json({
      error: {
        code: 'UPLOAD_ERROR',
        message:
          err.code === 'LIMIT_FILE_SIZE'
            ? `Uploaded file exceeds the ${MAX_PAYLOAD_BYTES / 1024}KB limit.`
            : err.message,
      },
    });
    return;
  }

  if (typeof err === 'object' && err !== null && 'type' in err) {
    const bodyErr = err as { type?: string; status?: number };
    if (bodyErr.type === 'entity.too.large' || bodyErr.status === 413) {
      res.status(413).json({
        error: {
          code: 'PAYLOAD_TOO_LARGE',
          message: `Request body exceeds the ${MAX_PAYLOAD_BYTES / 1024}KB limit.`,
        },
      });
      return;
    }
    if (bodyErr.type === 'entity.parse.failed') {
      res.status(400).json({
        error: {
          code: 'INVALID_JSON',
          message: 'Malformed JSON request body.',
        },
      });
      return;
    }
  }

  const message =
    err instanceof Error ? err.message : 'An unexpected internal server error occurred.';
  res.status(500).json({
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message,
    },
  });
}
