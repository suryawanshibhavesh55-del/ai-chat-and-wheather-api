// ============================================
//  Groq Chat Service
// ============================================
//  Encapsulates all interaction with the
//  Groq AI inference API.
// ============================================

import Groq from 'groq-sdk';
import config from '../config/index.js';
import logger from '../utils/logger.js';
import { ServiceUnavailableError } from '../utils/errors.js';

// ── Lazy-initialised Groq client ────────────
let groqClient = null;

/**
 * Returns (or creates) a singleton Groq SDK client.
 * Lazy init so the app can still start when the key
 * is missing — the route will return 503 instead of
 * crashing the entire process.
 */
const getGroqClient = () => {
  if (!config.groqApiKey) {
    throw new ServiceUnavailableError(
      'Chat service is not configured — GROQ_API_KEY is missing.'
    );
  }

  if (!groqClient) {
    groqClient = new Groq({ apiKey: config.groqApiKey });
    logger.info('Groq SDK client initialised.');
  }

  return groqClient;
};

/**
 * Send a user message to Groq and get the assistant
 * response.
 *
 * @param   {string} userMessage — The user's chat message.
 * @returns {Promise<Object>}    — { reply, model, usage }
 */
export const getChatResponse = async (userMessage) => {
  const client = getGroqClient();

  try {
    const chatCompletion = await client.chat.completions.create({
      model: config.groqModel,
      messages: [
        {
          role: 'system',
          content: config.groqSystemPrompt,
        },
        {
          role: 'user',
          content: userMessage,
        },
      ],
      max_tokens: config.groqMaxTokens,
      temperature: config.groqTemperature,
    });

    const choice = chatCompletion.choices?.[0];
    const reply = choice?.message?.content ?? '';

    return {
      reply,
      model: chatCompletion.model,
      usage: chatCompletion.usage || null,
      finish_reason: choice?.finish_reason || null,
    };
  } catch (error) {
    // ── Auth / quota errors ──
    if (error.status === 401 || error.status === 403) {
      logger.error('Groq authentication failed — check GROQ_API_KEY', {
        status: error.status,
      });
      throw new ServiceUnavailableError('Chat service authentication failed.');
    }

    if (error.status === 429) {
      logger.warn('Groq rate limit hit', { status: error.status });
      throw new ServiceUnavailableError(
        'AI service is currently rate-limited — please try again in a few seconds.'
      );
    }

    logger.error('Groq chat error', {
      message: error.message,
      status: error.status,
    });
    throw new ServiceUnavailableError('Unable to get a response from the AI service.');
  }
};
