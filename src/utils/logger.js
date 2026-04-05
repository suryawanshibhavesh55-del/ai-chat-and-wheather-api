// ============================================
//  Logger Utility
// ============================================
//  Simple structured logger that outputs JSON
//  in production and human‑readable text in dev.
// ============================================

import config from '../config/index.js';

const LEVELS = { error: 0, warn: 1, info: 2, debug: 3 };
const currentLevel = config.isProduction ? LEVELS.info : LEVELS.debug;

/**
 * Formats a log entry.
 *
 * @param {'error'|'warn'|'info'|'debug'} level
 * @param {string}  message
 * @param {Object}  [meta]
 */
function log(level, message, meta = {}) {
  if (LEVELS[level] > currentLevel) return;

  const entry = {
    timestamp: new Date().toISOString(),
    level: level.toUpperCase(),
    message,
    ...meta,
  };

  if (config.isProduction) {
    // Structured JSON for log aggregators (ELK, Datadog, etc.)
    const output = level === 'error' ? console.error : console.log;
    output(JSON.stringify(entry));
  } else {
    // Coloured human-readable for local dev
    const colours = { error: '\x1b[31m', warn: '\x1b[33m', info: '\x1b[36m', debug: '\x1b[90m' };
    const reset = '\x1b[0m';
    const prefix = `${colours[level]}[${entry.level}]${reset}`;
    console.log(`${prefix} ${entry.timestamp} — ${message}`, Object.keys(meta).length ? meta : '');
  }
}

const logger = {
  error: (msg, meta) => log('error', msg, meta),
  warn:  (msg, meta) => log('warn', msg, meta),
  info:  (msg, meta) => log('info', msg, meta),
  debug: (msg, meta) => log('debug', msg, meta),
};

export default logger;
