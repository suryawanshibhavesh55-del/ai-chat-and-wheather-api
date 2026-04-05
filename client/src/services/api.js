import axios from 'axios';

/**
 * Base API client.
 * In dev → Vite proxy handles /api → localhost:3000
 * In prod → same origin (Express serves both)
 */
const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

/**
 * Fetch weather data for a city.
 * @param {string} city
 * @returns {Promise<Object>} weather data
 */
export const fetchWeather = async (city) => {
  const { data } = await api.get(`/weather/${encodeURIComponent(city)}`);
  return data;
};

/**
 * Send a message to the AI chat.
 * @param {string} message
 * @returns {Promise<Object>} AI response
 */
export const sendChatMessage = async (message) => {
  const { data } = await api.post('/chat', { message });
  return data;
};

export default api;
