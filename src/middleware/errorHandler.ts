import { Request, Response, NextFunction } from 'express';
import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';
import { QueryFailedError } from 'typeorm';
import { AppError } from '../utils/AppError';
import { logger } from '../utils/logger';

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  const requestId = req.requestId ?? 'unknown';

  // ── JWT Errors ──────────────────────────────────────────
  if (err instanceof TokenExpiredError) {
    res.status(401).json({ success: false, message: 'Token expired. Please login again.' });
    return;
  }
  if (err instanceof JsonWebTokenError) {
    res.status(401).json({ success: false, message: 'Invalid token.' });
    return;
  }

  // ── TypeORM / DB Errors ─────────────────────────────────
  if (err instanceof QueryFailedError) {
    const pgErr = err as QueryFailedError & { code?: string; detail?: string };
    if (pgErr.code === '23505') {
      // Unique constraint violation
      res.status(409).json({ success: false, message: 'Duplicate entry – resource already exists.', detail: pgErr.detail });
      return;
    }
    logger.error('DB query failed', { requestId, err });
    res.status(500).json({ success: false, message: 'Database error' });
    return;
  }

  // ── Operational AppErrors ───────────────────────────────
  if (err instanceof AppError && err.isOperational) {
    if (err.statusCode >= 500) {
      logger.error('Operational server error', { requestId, err });
    }
    res.status(err.statusCode).json({ success: false, message: err.message });
    return;
  }

  // ── Unknown / Programming Errors ────────────────────────
  logger.error('Unexpected error', { requestId, err });
  res.status(500).json({
    success: false,
    message: 'An unexpected error occurred. Please try again later.',
  });
}

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.path} not found` });
}
