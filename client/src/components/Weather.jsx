import { useState } from 'react';
import { fetchWeather } from '../services/api';
import { useReveal } from '../hooks/useReveal';

const SUGGESTIONS = ['Mumbai', 'London', 'New York', 'Tokyo', 'Dubai'];

function formatTime(isoStr) {
  if (!isoStr) return '—';
  return new Date(isoStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function Weather() {
  const headerRef = useReveal();
  const panelRef = useReveal(0.1);

  const [city, setCity] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [weather, setWeather] = useState(null);

  const handleSearch = async (searchCity) => {
    const target = (searchCity || city).trim();
    if (!target) return;

    setLoading(true);
    setError('');
    setWeather(null);

    try {
      const res = await fetchWeather(target);
      setWeather(res.data);
    } catch (err) {
      const msg =
        err.response?.data?.error?.message ||
        'Unable to fetch weather data. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter') handleSearch();
  };

  return (
    <section className="section" id="weather">
      <div className="section__inner">
        {/* Header */}
        <div className="section__header reveal" ref={headerRef}>
          <span className="section__badge">🌍 Weather</span>
          <h2 className="section__title">
            Instant <span className="gradient-text">Weather</span> Lookup
          </h2>
          <p className="section__desc">
            Get real-time weather conditions for any city worldwide. Temperature,
            humidity, wind speed and more.
          </p>
        </div>

        {/* Panel */}
        <div className="weather-panel reveal reveal--delay" ref={panelRef}>
          {/* Search */}
          <div className="weather-search">
            <div className="search-box">
              <span className="search-box__icon">🔍</span>
              <input
                type="text"
                className="search-box__input"
                id="weather-input"
                placeholder="Enter a city name…"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                onKeyDown={onKeyDown}
                autoComplete="off"
              />
              <button
                className="search-box__btn"
                onClick={() => handleSearch()}
                disabled={loading || !city.trim()}
              >
                <span>{loading ? 'Searching…' : 'Search'}</span>
                {!loading && (
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path
                      d="M3 8h10M9 4l4 4-4 4"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </button>
            </div>
            <div className="weather-suggestions">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  className="suggestion-chip"
                  onClick={() => {
                    setCity(s);
                    handleSearch(s);
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Loading */}
          {loading && (
            <div className="weather-loading">
              <div className="spinner"></div>
              <span>Fetching weather data…</span>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="weather-error">
              <span className="weather-error__icon">⚠️</span>
              <p>{error}</p>
            </div>
          )}

          {/* Result */}
          {weather && !loading && (
            <div className="weather-card">
              <div className="weather-card__header">
                <div>
                  <h3 className="weather-card__city">{weather.city_name}</h3>
                  <p className="weather-card__country">{weather.country}</p>
                </div>
                <div className="weather-card__temp-wrap">
                  <span className="weather-card__temp">{weather.temp}</span>
                  <span className="weather-card__unit">°C</span>
                </div>
              </div>

              <p className="weather-card__desc">{weather.description}</p>

              <div className="weather-card__grid">
                <div className="weather-stat">
                  <span className="weather-stat__icon">🌡️</span>
                  <span className="weather-stat__label">Feels Like</span>
                  <span className="weather-stat__value">{weather.feels_like}°C</span>
                </div>
                <div className="weather-stat">
                  <span className="weather-stat__icon">💧</span>
                  <span className="weather-stat__label">Humidity</span>
                  <span className="weather-stat__value">{weather.humidity}%</span>
                </div>
                <div className="weather-stat">
                  <span className="weather-stat__icon">💨</span>
                  <span className="weather-stat__label">Wind</span>
                  <span className="weather-stat__value">{weather.wind_speed} m/s</span>
                </div>
                <div className="weather-stat">
                  <span className="weather-stat__icon">🔻</span>
                  <span className="weather-stat__label">Pressure</span>
                  <span className="weather-stat__value">{weather.pressure} hPa</span>
                </div>
                <div className="weather-stat">
                  <span className="weather-stat__icon">👁️</span>
                  <span className="weather-stat__label">Visibility</span>
                  <span className="weather-stat__value">
                    {weather.visibility ? `${(weather.visibility / 1000).toFixed(1)} km` : '—'}
                  </span>
                </div>
                <div className="weather-stat">
                  <span className="weather-stat__icon">☁️</span>
                  <span className="weather-stat__label">Clouds</span>
                  <span className="weather-stat__value">{weather.clouds ?? '—'}%</span>
                </div>
              </div>

              <div className="weather-card__sun">
                <span>🌅 {formatTime(weather.sunrise)}</span>
                <span>🌇 {formatTime(weather.sunset)}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
