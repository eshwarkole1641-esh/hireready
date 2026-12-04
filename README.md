# HireReadyOS: Proof-of-Work & Industry Alignment Engine

HireReadyOS solves the **Blind Grind & AI Dependency Trap** in Indian engineering colleges—turning passive DSA memorization and tutorial clones into verifiable production engineering clarity, anti-tutorial problem statements, metric-driven resume diffs, and live Hiring Jury defenses.

## Architecture Overview

```
+-----------------------------------------------------------------------------+
|  Browser Client (/client/src) — React 19 + TypeScript + Tailwind CSS        |
|  - Onboarding Confusion -> Career Clarity OS Bento Grid                     |
|  - 8 Modules + React.lazy (Hiring Jury, Resume Surgery) + WCAG 2.1 AA      |
+--------------------------------------+--------------------------------------+
                                       | HTTPS / JSON / Multipart PDF (<=50KB)
                                       v
+-----------------------------------------------------------------------------+
|  Express Security & Performance Gateway (/server/src)                       |
|  - helmet (CSP, HSTS, X-Content-Type-Options) + Restrictive CORS            |
|  - compression (gzip) + 50KB Payload Guard + express-rate-limit (60/15m)    |
|  - Zod Input Validation + HTML/XSS Sanitizer + PDF %PDF- Magic-Byte Check   |
+--------------------------------------+--------------------------------------+
                                       |
             +-------------------------+-------------------------+
             | Cache Hit (<5ms)                                  | Cache Miss
             v                                                   v
+-----------------------------+                    +--------------------------+
| SHA-256 NodeCache           |                    | GeminiService            |
| Key: sha256(route+payload)  |                    | @google/genai            |
| TTL: 3600s                  |                    | model: gemini-4-hydrogen |
+-----------------------------+                    | Strict responseSchema    |
                                                   +--------------------------+
```

## The 8 Integrated HireReadyOS Modules

1. **Discover — Industry Reality Translator** (`POST /api/discover`): Converts college topics (e.g., _Arrays & Sliding Window_, _SQL Joins_) into production workloads (rate limiters, query planners) and 3 career tracks (_Core Engineering_, _High-Growth Product_, _Emerging AI/Systems_).
2. **Roadmap — Purpose-Driven Reverse Roadmap** (`POST /api/roadmap`): Splits milestones into _Foundations (The Why)_, _Production Skills (The How)_, and _Proof-of-Work (The Evidence)_.
3. **Learn & Upskill — Dynamic AI Career Agent** (`POST /api/agent-coach`): Context-aware sidebar coach that updates automatically as roadmap checkboxes are toggled.
4. **Build & Showcase — Anti-Tutorial Project Generator** (`POST /api/projects`): Bans generic clones (Netflix, Spotify, To-Do) and outputs 3 production-constrained briefs with architectural trade-offs and hireability rubrics.
5. **Professional Identity — Resume Surgery** (`POST /api/resume-surgery`): Accepts pasted text or PDF uploads (`<= 50KB`) and generates side-by-side Before/After Redline Diffs plus missing skill priorities.
6. **The Hiring Jury — Defend Your 20%** (`POST /api/jury/start`, `POST /api/jury/evaluate`): 3-person industry panel (Tech Lead, Security Engineer, Engineering Director) asking 5 adversarial questions on scalability at 10k concurrent users, DB trade-offs, and original ownership, producing a shareable Verdict Card.
7. **Opportunities — Hackathons & Open Source** (`POST /api/opportunities`): Curates domain tracks and OSS targets unlocked by verified readiness.
8. **Internships / Jobs — Readiness-Gated Action Hub** (`POST /api/opportunities`): Computes live Industry Readiness % from roadmap completion (45 pts), Hiring Jury score (35 pts), and module coverage (20 pts).

## Setup & Local Development

### Prerequisites

- Node.js `>= 22`
- A Gemini API key set in environment variable `GEMINI_API_KEY`

### Commands

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env
# Set GEMINI_API_KEY in .env (never exposed to the client)

# 3. Start full-stack dev server (Express + Vite HMR-free middleware on port 3000)
npm run dev

# 4. Run full automated test suite (Vitest + Supertest + React Testing Library)
npm test

# 5. Typecheck and lint (TypeScript strict + ESLint)
npm run lint

# 6. Build production bundle (dist/ + dist/server.mjs) and run
npm run build
npm start
```

## Docker / Google Cloud Run Deployment

```bash
# Deploy directly from source to Google Cloud Run
gcloud run deploy hirereadyos \
  --source . \
  --region asia-south1 \
  --allow-unauthenticated \
  --port 8080 \
  --set-secrets GEMINI_API_KEY=GEMINI_API_KEY:latest

# Or test the multi-stage container locally
docker build -t hirereadyos .
docker run -p 8080:8080 -e GEMINI_API_KEY="your_key" hirereadyos
```

The multi-stage `Dockerfile` uses `node:22-alpine`, prunes dev dependencies in the builder stage so runtime dependencies are copied without a second install, enables gzip compression, handles `SIGTERM`/`SIGINT` graceful shutdown, runs as non-root `appuser`, and listens on `process.env.PORT || 8080`.

## API Documentation

All `/api/*` endpoints enforce `50KB` payload caps, Zod schema validation, HTML/script sanitization, `60 req / 15 min` rate limiting, and SHA-256 response caching.

| Endpoint              | Method | Request Body                                                                           | Response                                             |
| --------------------- | ------ | -------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `/api/health`         | `GET`  | —                                                                                      | `{ status, service, cache, timestamp }`              |
| `/api/discover`       | `POST` | `{ topic, currentSemester?, targetDomain? }`                                           | `{ data: DiscoverResponse, cached, cacheKey }`       |
| `/api/roadmap`        | `POST` | `{ goal, currentSkills, weeklyHours }`                                                 | `{ data: RoadmapResponse, cached, cacheKey }`        |
| `/api/agent-coach`    | `POST` | `{ goal, completedMilestones, nextMilestone, question? }`                              | `{ data: AgentCoachResponse, cached, cacheKey }`     |
| `/api/projects`       | `POST` | `{ targetRole, coreStack, experienceLevel? }`                                          | `{ data: ProjectsResponse, cached, cacheKey }`       |
| `/api/resume-surgery` | `POST` | JSON `{ resumeText, targetRole }` or `multipart/form-data` with `resumePdf` (`<=50KB`) | `{ data: ResumeSurgeryResponse, cached, cacheKey }`  |
| `/api/jury/start`     | `POST` | `{ projectTitle, projectDescription, claimedStack }`                                   | `{ data: JuryStartResponse, cached, cacheKey }`      |
| `/api/jury/evaluate`  | `POST` | `{ projectTitle, projectDescription, qaPairs[] }`                                      | `{ data: JuryEvaluationResponse, cached, cacheKey }` |
| `/api/opportunities`  | `POST` | `{ readinessScore, targetRole, primaryStack, completedModulesCount }`                  | `{ data: OpportunitiesResponse, cached, cacheKey }`  |

## Live Application

- **Live Shared URL:** [https://ais-pre-6ft4nwijk5dfobyxspglai-1027628567359.asia-east1.run.app](https://ais-pre-6ft4nwijk5dfobyxspglai-1027628567359.asia-east1.run.app)
- **Development Preview URL:** [https://ais-dev-6ft4nwijk5dfobyxspglai-1027628567359.asia-east1.run.app](https://ais-dev-6ft4nwijk5dfobyxspglai-1027628567359.asia-east1.run.app)
