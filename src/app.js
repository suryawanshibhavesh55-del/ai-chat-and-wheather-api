// ============================================
//  Smart Daily Assistant — Express Application
// ============================================
//  This file ONLY builds and exports the Express
//  app.  It does NOT listen on a port — that is
//  the server's job.  This separation makes the
//  app trivially testable.
// ============================================

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import path from 'path';
import { fileURLToPath } from 'url';

import config from './config/index.js';
import logger from './utils/logger.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import errorHandler from './middleware/errorHandler.js';
import { NotFoundError } from './utils/errors.js';

// ── Route modules ────────────────────────────
import weatherRoutes from './routes/weatherRoutes.js';
import chatRoutes from './routes/chatRoutes.js';

// ── Create application ──────────────────────
const app = express();

// Resolve __dirname for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ==============================================
//  MIDDLEWARE — order matters
// ==============================================

// Security headers (relaxed for serving our own frontend)
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  })
);

// CORS — allow all origins in dev, restrict in production
app.use(
  cors({
    origin: config.isProduction
      ? process.env.ALLOWED_ORIGINS?.split(',') || '*'
      : '*',
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  })
);

// Gzip / Brotli compression
app.use(compression());

// Body parsing
app.use(express.json({ limit: '16kb' }));
app.use(express.urlencoded({ extended: true, limit: '16kb' }));

// Request logging
app.use(
  morgan(config.isProduction ? 'combined' : 'dev', {
    stream: { write: (msg) => logger.info(msg.trim()) },
  })
);

// General rate limiter (applied to all /api routes)
app.use('/api', apiLimiter);

// ==============================================
//  STATIC FILES — serve the React build
// ==============================================
const clientBuildPath = path.join(__dirname, '..', 'client', 'dist');
app.use(express.static(clientBuildPath));

// ==============================================
//  ROUTES
// ==============================================

/**
 * GET /api/health
 * Detailed health check (useful for monitoring).
 */
app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    status: 'healthy',
    uptime: `${Math.floor(process.uptime())}s`,
    memoryUsage: {
      rss: `${Math.round(process.memoryUsage().rss / 1024 / 1024)} MB`,
      heapUsed: `${Math.round(process.memoryUsage().heapUsed / 1024 / 1024)} MB`,
    },
    timestamp: new Date().toISOString(),
  });
});

// Feature routes
app.use('/api/weather', weatherRoutes);
app.use('/api/chat', chatRoutes);

// ==============================================
//  API 404 CATCH-ALL (must be before SPA fallback)
// ==============================================
app.all('/api/{*path}', (_req, _res, next) => {
  next(new NotFoundError('The requested API endpoint does not exist.'));
});

// ==============================================
//  SPA FALLBACK — serve index.html for all other routes
// ==============================================
app.get('{*path}', (_req, res) => {
  res.sendFile(path.join(clientBuildPath, 'index.html'));
});

// ==============================================
//  GLOBAL ERROR HANDLER (must be last)
// ==============================================
app.use(errorHandler);

export default app;
