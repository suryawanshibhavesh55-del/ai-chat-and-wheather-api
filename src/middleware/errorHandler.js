// ============================================
//  Global Error-handling Middleware
// ============================================
//  Must be the LAST middleware registered.
//  Catches both operational (AppError) and
//  unexpected errors, returning a consistent
//  JSON shape to every client.
// ============================================

import logger from '../utils/logger.js';
import config from '../config/index.js';

/**
 * Express error-handling middleware (4-arg signature).
 */
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, _req, res, _next) => {
  // ── Determine status & message ────────────
  const statusCode = err.statusCode || 500;
  const isOperational = err.isOperational || false;

  // Log every error; full stack for unexpected ones
  if (!isOperational || statusCode >= 500) {
    logger.error('Unhandled server error', {
      message: err.message,
      stack: err.stack,
      statusCode,
    });
  } else {
    logger.warn('Operational error', {
      message: err.message,
      statusCode,
    });
  }

  // ── Build response ────────────────────────
  const response = {
    success: false,
    error: {
      message: isOperational ? err.message : 'Internal server error',
      ...(config.isProduction ? {} : { stack: err.stack }),
    },
  };

  res.status(statusCode).json(response);
};

export default errorHandler;
