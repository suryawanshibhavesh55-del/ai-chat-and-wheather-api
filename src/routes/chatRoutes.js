// ============================================
//  Chat Routes
// ============================================

import { Router } from 'express';
import { chat } from '../controllers/chatController.js';
import { validateChatBody } from '../middleware/validators.js';
import { chatLimiter } from '../middleware/rateLimiter.js';

const router = Router();

/**
 * POST /api/chat
 *
 * Sends a user message to Groq AI and returns
 * the assistant response.
 */
router.post('/', chatLimiter, validateChatBody, chat);

export default router;
