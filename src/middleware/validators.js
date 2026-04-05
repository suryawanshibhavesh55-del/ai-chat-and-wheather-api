// ============================================
//  Request Validation Middleware
// ============================================

import { BadRequestError } from '../utils/errors.js';

/**
 * Validates that the chat request body contains
 * a non-empty `message` string.
 */
export const validateChatBody = (req, _res, next) => {
  const { message } = req.body;

  if (!message || typeof message !== 'string' || message.trim().length === 0) {
    return next(new BadRequestError('Request body must include a non-empty "message" string.'));
  }

  // Enforce a sane max length to prevent abuse
  if (message.length > 4000) {
    return next(new BadRequestError('Message must be 4 000 characters or fewer.'));
  }

  // Sanitise: trim whitespace
  req.body.message = message.trim();
  next();
};

/**
 * Validates :city param is a reasonable city name.
 */
export const validateCityParam = (req, _res, next) => {
  const { city } = req.params;

  if (!city || typeof city !== 'string' || city.trim().length === 0) {
    return next(new BadRequestError('A valid city name is required.'));
  }

  if (city.length > 100) {
    return next(new BadRequestError('City name must be 100 characters or fewer.'));
  }

  // Allow only letters, spaces, hyphens, apostrophes, dots
  if (!/^[a-zA-Z\s\-'.]+$/.test(city)) {
    return next(new BadRequestError('City name contains invalid characters.'));
  }

  req.params.city = city.trim();
  next();
};
