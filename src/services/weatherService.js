// ============================================
//  Weather Service
// ============================================
//  Encapsulates all interaction with the
//  OpenWeatherMap API.
// ============================================

import axios from 'axios';
import config from '../config/index.js';
import logger from '../utils/logger.js';
import { NotFoundError, ServiceUnavailableError } from '../utils/errors.js';

/**
 * Fetch current weather for a city.
 *
 * @param   {string} city — City name (e.g. "London").
 * @returns {Promise<Object>} — Normalised weather data.
 * @throws  {NotFoundError}             — City not found (OWM 404).
 * @throws  {ServiceUnavailableError}   — Missing key or upstream failure.
 */
export const getWeatherByCity = async (city) => {
  if (!config.weatherApiKey) {
    throw new ServiceUnavailableError(
      'Weather service is not configured — WEATHER_API_KEY is missing.'
    );
  }

  try {
    const { data } = await axios.get(config.weatherBaseUrl, {
      params: {
        q: city,
        appid: config.weatherApiKey,
      },
      timeout: 8000, // 8-second hard timeout
    });

    // ── Normalise response ────────────────
    const tempCelsius = parseFloat((data.main.temp - 273.15).toFixed(2));
    const feelsLikeCelsius = parseFloat((data.main.feels_like - 273.15).toFixed(2));
    const tempMinCelsius = parseFloat((data.main.temp_min - 273.15).toFixed(2));
    const tempMaxCelsius = parseFloat((data.main.temp_max - 273.15).toFixed(2));

    return {
      city_name: data.name,
      country: data.sys?.country || null,
      coordinates: {
        lat: data.coord?.lat,
        lon: data.coord?.lon,
      },
      temp: tempCelsius,
      feels_like: feelsLikeCelsius,
      temp_min: tempMinCelsius,
      temp_max: tempMaxCelsius,
      description: data.weather[0]?.description || 'N/A',
      icon: data.weather[0]?.icon || null,
      humidity: data.main.humidity,
      pressure: data.main.pressure,
      wind_speed: data.wind?.speed || null,
      visibility: data.visibility || null,
      clouds: data.clouds?.all || null,
      sunrise: data.sys?.sunrise
        ? new Date(data.sys.sunrise * 1000).toISOString()
        : null,
      sunset: data.sys?.sunset
        ? new Date(data.sys.sunset * 1000).toISOString()
        : null,
    };
  } catch (error) {
    // ── OWM returns 404 for unknown cities ──
    if (error.response?.status === 404) {
      throw new NotFoundError(`City "${city}" not found. Please check the spelling and try again.`);
    }

    // ── OWM auth errors ──
    if (error.response?.status === 401) {
      logger.error('OpenWeatherMap auth failed — check WEATHER_API_KEY', {
        status: error.response.status,
      });
      throw new ServiceUnavailableError('Weather service authentication failed.');
    }

    // ── Timeout / network errors ──
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
      logger.error('OpenWeatherMap request timed out', { city });
      throw new ServiceUnavailableError('Weather service timed out — please try again.');
    }

    // ── Anything else ──
    logger.error('Weather service error', {
      message: error.message,
      status: error.response?.status,
    });
    throw new ServiceUnavailableError('Unable to fetch weather data at this time.');
  }
};
