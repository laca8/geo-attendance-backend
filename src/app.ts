import 'reflect-metadata';
import 'express-async-errors';
import express, { Application } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';

import { env } from './config/env';
import { httpLogger } from './middleware/httpLogger';
import { requestIdMiddleware } from './middleware/requestId';
import { globalRateLimiter } from './middleware/rateLimiter';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import apiRoutes from './routes/index';

export function createApp(): Application {
  const app = express();

  // ── Security headers ──────────────────────────────────────────────────
  app.use(helmet());

  // ── CORS ──────────────────────────────────────────────────────────────
  app.use(
    cors({
      origin: env.corsOrigin,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id'],
      credentials: true,
    })
  );

  // ── Compression ───────────────────────────────────────────────────────
  app.use(compression());

  // ── Body parsing ──────────────────────────────────────────────────────
  app.use(express.json({ limit: '10kb' }));
  app.use(express.urlencoded({ extended: true, limit: '10kb' }));

  // ── Request tracing ───────────────────────────────────────────────────
  app.use(requestIdMiddleware);

  // ── HTTP access logging ───────────────────────────────────────────────
  app.use(httpLogger);

  // ── Rate limiting ─────────────────────────────────────────────────────
  app.use('/api', globalRateLimiter);

  // ── Routes ────────────────────────────────────────────────────────────
  app.use('/api', apiRoutes);

  // ── 404 handler ───────────────────────────────────────────────────────
  app.use(notFoundHandler);

  // ── Global error handler (must be last) ──────────────────────────────
  app.use(errorHandler);

  return app;
}
