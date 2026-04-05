// ============================================
//  Weather Routes
// ============================================

import { Router } from 'express';
import { getWeather } from '../controllers/weatherController.js';
import { validateCityParam } from '../middleware/validators.js';

const router = Router();

/**
 * GET /api/weather/:city
 *
 * Returns current weather for the specified city.
 */
router.get('/:city', validateCityParam, getWeather);

export default router;
