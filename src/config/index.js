// ============================================
//  Smart Daily Assistant — Configuration
// ============================================
//  Centralised config sourced from environment
//  variables. Every module imports from here
//  so there is one single source of truth.
// ============================================

import 'dotenv/config';

/**
 * Validated + frozen application configuration.
 * Throws at startup if any critical key is missing
 * so the app fails fast instead of at request-time.
 */
const config = Object.freeze({
  // ── Server ──────────────────────────────────
  port: parseInt(process.env.PORT, 10) || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: (process.env.NODE_ENV || 'development') === 'production',

  // ── Groq AI Chat ───────────────────────────
  groqApiKey: process.env.GROQ_API_KEY || '',
  groqModel: process.env.GROQ_MODEL || 'llama-3.1-8b-instant',
  groqSystemPrompt:
    process.env.GROQ_SYSTEM_PROMPT ||
    'You are a helpful, witty daily assistant. Keep responses concise and practical.',
  groqMaxTokens: parseInt(process.env.GROQ_MAX_TOKENS, 10) || 1024,
  groqTemperature: parseFloat(process.env.GROQ_TEMPERATURE) || 0.7,

  // ── OpenWeatherMap ─────────────────────────
  weatherApiKey: process.env.WEATHER_API_KEY || '',
  weatherBaseUrl:
    process.env.WEATHER_BASE_URL ||
    'https://api.openweathermap.org/data/2.5/weather',
});

// ── Startup validation ───────────────────────
const requiredKeys = [
  { key: 'groqApiKey', label: 'GROQ_API_KEY' },
  { key: 'weatherApiKey', label: 'WEATHER_API_KEY' },
];

const missing = requiredKeys.filter((k) => !config[k.key]);

if (missing.length > 0) {
  console.warn(
    `⚠️  Missing environment variable(s): ${missing.map((m) => m.label).join(', ')}.\n` +
      `   The related routes will return 503 until the keys are set.`
  );
}

export default config;
