# 🧠 Smart Daily Assistant — API

> Production-grade Express.js backend with **Weather** (OpenWeatherMap) and **AI Chat** (Groq / LLaMA 3) services.

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Create your .env (copy the template)
cp .env.example .env
# → Fill in GROQ_API_KEY and WEATHER_API_KEY

# 3. Run in development (auto-restarts on file changes)
npm run dev

# 4. Run in production
npm start
```

---

## API Endpoints

| Method | Endpoint              | Description                 |
| ------ | --------------------- | --------------------------- |
| `GET`  | `/`                   | Health check / liveness     |
| `GET`  | `/api/health`         | Detailed health + uptime    |
| `GET`  | `/api/weather/:city`  | Current weather for a city  |
| `POST` | `/api/chat`           | AI chat (Groq / LLaMA 3)   |

### Weather — `GET /api/weather/:city`

```bash
curl http://localhost:3000/api/weather/London
```

**Response:**
```json
{
  "success": true,
  "data": {
    "city_name": "London",
    "country": "GB",
    "temp": 15.23,
    "feels_like": 14.01,
    "description": "broken clouds",
    "humidity": 72,
    "wind_speed": 3.6
  },
  "timestamp": "2026-04-05T12:00:00.000Z"
}
```

### Chat — `POST /api/chat`

```bash
curl -X POST http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "What should I have for breakfast?"}'
```

**Response:**
```json
{
  "success": true,
  "data": {
    "reply": "Here are some quick breakfast ideas...",
    "model": "llama3-8b-8192",
    "usage": { "prompt_tokens": 42, "completion_tokens": 128 },
    "finish_reason": "stop"
  },
  "timestamp": "2026-04-05T12:00:00.000Z"
}
```

---

## Environment Variables

| Variable           | Required | Description                     |
| ------------------ | -------- | ------------------------------- |
| `PORT`             | No       | Server port (default `3000`)    |
| `NODE_ENV`         | No       | `development` / `production`    |
| `GROQ_API_KEY`     | Yes      | Your Groq API key               |
| `WEATHER_API_KEY`  | Yes      | Your OpenWeatherMap API key      |
| `GROQ_MODEL`       | No       | Model to use (default `llama3-8b-8192`) |
| `GROQ_MAX_TOKENS`  | No       | Max response tokens (default `1024`)    |
| `ALLOWED_ORIGINS`  | No       | Comma-separated origins for CORS (prod) |

---

## Project Structure

```
src/
├── config/          # Centralised environment config
│   └── index.js
├── controllers/     # Route handlers (thin layer)
│   ├── chatController.js
│   └── weatherController.js
├── middleware/       # Express middleware
│   ├── errorHandler.js
│   ├── rateLimiter.js
│   └── validators.js
├── routes/          # Route definitions
│   ├── chatRoutes.js
│   └── weatherRoutes.js
├── services/        # Business logic & external API calls
│   ├── chatService.js
│   └── weatherService.js
├── utils/           # Shared utilities
│   ├── errors.js
│   └── logger.js
├── app.js           # Express app factory
└── server.js        # Entry point (listen + graceful shutdown)
```

---

## Production Features

- **Helmet** — Security headers out of the box
- **Rate Limiting** — 100 req/15 min (general), 20 req/15 min (chat)
- **Compression** — gzip/brotli response compression
- **Structured Logging** — JSON in production, coloured text in dev
- **Input Validation** — Body & param validation before handlers
- **Graceful Shutdown** — SIGTERM/SIGINT handlers with forced timeout
- **Centralised Error Handling** — Consistent JSON error responses
- **Custom Error Classes** — Operational vs. programmer error separation

---

## License

ISC
