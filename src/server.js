// ============================================
//  Smart Daily Assistant — Server Entry Point
// ============================================
//  Boots the HTTP server with graceful shutdown.
// ============================================

import app from './app.js';
import config from './config/index.js';
import logger from './utils/logger.js';

// ── Start listening ──────────────────────────
const server = app.listen(config.port, () => {
  logger.info(`✅ Server running on http://localhost:${config.port}`, {
    environment: config.nodeEnv,
    pid: process.pid,
  });
  logger.info('Registered endpoints:', {
    health: 'GET  /',
    weather: 'GET  /api/weather/:city',
    chat: 'POST /api/chat',
  });
});

// ── Graceful shutdown ────────────────────────
const shutdown = (signal) => {
  logger.info(`${signal} received — shutting down gracefully…`);
  server.close(() => {
    logger.info('HTTP server closed.');
    process.exit(0);
  });

  // Force-kill after 10 s if connections hang
  setTimeout(() => {
    logger.error('Forced shutdown after timeout.');
    process.exit(1);
  }, 10_000);
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

// ── Unhandled rejection / exception safety net ─
process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled Rejection', { reason: reason?.toString() });
});

process.on('uncaughtException', (err) => {
  logger.error('Uncaught Exception — exiting', {
    message: err.message,
    stack: err.stack,
  });
  process.exit(1);
});
