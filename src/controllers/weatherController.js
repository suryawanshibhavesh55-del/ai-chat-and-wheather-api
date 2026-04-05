// ============================================
//  Weather Controller
// ============================================

import { getWeatherByCity } from '../services/weatherService.js';
import logger from '../utils/logger.js';

/**
 * GET /api/weather/:city
 *
 * Fetches current weather data for the given city
 * and returns a normalised JSON response.
 */
export const getWeather = async (req, res, next) => {
  try {
    const { city } = req.params;

    logger.debug('Weather request received', { city });

    const weather = await getWeatherByCity(city);

    res.status(200).json({
      success: true,
      data: weather,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};
