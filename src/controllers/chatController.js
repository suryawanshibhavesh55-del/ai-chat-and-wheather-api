// ============================================
//  Chat Controller
// ============================================

import { getChatResponse } from '../services/chatService.js';
import logger from '../utils/logger.js';

/**
 * POST /api/chat
 *
 * Receives a { message } body, sends it to Groq,
 * and returns the AI response.
 */
export const chat = async (req, res, next) => {
  try {
    const { message } = req.body;

    logger.debug('Chat request received', {
      messageLength: message.length,
    });

    const result = await getChatResponse(message);

    res.status(200).json({
      success: true,
      data: {
        reply: result.reply,
        model: result.model,
        usage: result.usage,
        finish_reason: result.finish_reason,
      },
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};
