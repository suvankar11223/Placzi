# Placzi: Elite AI Resume Architect

Placzi is an AI-driven resume builder and career strategist powered by React, Express, MongoDB, Llama-3 (via Groq), and Transformers.js embeddings.

## Architecture Overview

- **Frontend (`Frontend/`)**: React + Vite + Tailwind CSS + Redux Toolkit.
  - Defaults to same-origin `/api` requests so production builds work anywhere (Docker, single-server Express, Nginx reverse proxy) without hardcoding `localhost:5001`.
  - Uses Vite's `/api` proxy in local development (`API_PROXY_TARGET=http://localhost:5001`).
  - Supports external API origins via `VITE_APP_URL` (trailing slashes normalized automatically).
- **Backend (`Backend/`)**: Express + Mongoose + JWT Cookie Auth + Groq & Xenova AI services.
  - Serves `/api/health`, `/api/users/*`, `/api/resumes/*`, `/api/ai/*`.
  - Automatically serves built static assets from `Backend/public` or `Frontend/dist` when present.

## Quick Start

### 1. Environment Setup

Copy the example environment files if needed:

- `Backend/.env.example` -> `Backend/.env`
- `Frontend/.env.example` -> `Frontend/.env.local`

Key Backend variables (`Backend/.env`):

```env
MONGODB_URI=mongodb://127.0.0.1:27017/placzi
PORT=5001
JWT_SECRET_KEY=your-secret-key
JWT_SECRET_EXPIRES_IN=1d
NODE_ENV=Dev
ALLOWED_SITE=http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://localhost:5001
GROQ_API_KEY=gsk_your_key
```

Key Frontend variables (`Frontend/.env.local`):

```env
# Leave empty for Vite dev proxy or same-origin full-stack serving
VITE_APP_URL=
API_PROXY_TARGET=http://localhost:5001
```

### 2. Run Locally (Development)

```bash
npm run install:all
npm run dev
```

Or run each service separately:

```bash
cd Backend && npm install && npm run dev
cd Frontend && npm install && npm run dev
```

### 3. Run Full-Stack Production Build (Single Server)

```bash
npm run build
npm start
```

### 4. Run with Docker Compose (MongoDB + Full-Stack App)

```bash
docker compose up --build -d
```

App and API are then available together at `http://localhost:5001`.

## Testing & CI/CD

Run all checks locally:

```bash
npm run ci
```

GitHub Actions workflows in `.github/workflows/`:

- **`ci.yml`**: Runs Frontend ESLint, unit tests, production build (verifying no hardcoded `localhost:5001` leaks into `dist/`), Backend syntax checks, API + live MongoDB integration tests, full-stack E2E smoke verification, and Docker build validation.
- **`cd.yml`**: Runs CI verification on `main`/`master` pushes or `v*.*.*` tags, publishes the full-stack container image to `ghcr.io`, and optionally triggers `DEPLOY_WEBHOOK_URL`.
