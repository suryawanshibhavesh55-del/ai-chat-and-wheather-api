// ============================================
//  Custom Application Errors
// ============================================

/**
 * Base application error — every custom error extends this.
 * Carries an HTTP `statusCode` so error middleware can
 * respond with the correct status automatically.
 */
export class AppError extends Error {
  /**
   * @param {string}  message    — Human-readable error description.
   * @param {number}  statusCode — HTTP status code to send (default 500).
   */
  constructor(message, statusCode = 500) {
    super(message);
    this.name = this.constructor.name;
    this.statusCode = statusCode;
    this.isOperational = true;          // operational vs programmer error
    Error.captureStackTrace(this, this.constructor);
  }
}

/** 404 — resource not found. */
export class NotFoundError extends AppError {
  constructor(message = 'Resource not found') {
    super(message, 404);
  }
}

/** 400 — bad client input. */
export class BadRequestError extends AppError {
  constructor(message = 'Bad request') {
    super(message, 400);
  }
}

/** 503 — service unavailable (missing API key, upstream down). */
export class ServiceUnavailableError extends AppError {
  constructor(message = 'Service temporarily unavailable') {
    super(message, 503);
  }
}

/** 429 — too many requests. */
export class TooManyRequestsError extends AppError {
  constructor(message = 'Too many requests — please slow down') {
    super(message, 429);
  }
}
