import type { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';

export class AppError extends Error {
  statusCode: number;
  code: string;
  details?: unknown;

  constructor(message: string, statusCode = 400, code = 'BAD_REQUEST', details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export class ProviderNotConfiguredError extends AppError {
  provider: string;
  requiredEnv: string[];

  constructor(provider: string, requiredEnv: string[], message: string) {
    super(message, 503, 'PROVIDER_NOT_CONFIGURED', { provider, requiredEnv });
    this.provider = provider;
    this.requiredEnv = requiredEnv;
  }
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: 'Validation failed',
      code: 'VALIDATION_ERROR',
      issues: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    });
    return;
  }

  if (err instanceof ProviderNotConfiguredError) {
    res.status(err.statusCode).json({
      error: err.message,
      code: err.code,
      configured: false,
      provider: err.provider,
      requiredEnv: err.requiredEnv,
    });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: err.message,
      code: err.code,
      details: err.details,
    });
    return;
  }

  console.error('[UnhandledServerError]', err);
  res.status(500).json({
    error: 'An unexpected server error occurred. Please try again later.',
    code: 'INTERNAL_SERVER_ERROR',
  });
}
