# 🌱 EcoRise

**Agent-assisted climate advisory and sustainable practice tracking for Rwandan smallholder farmers.**

Most climate advisory apps assume farmers own a smartphone. EcoRise puts the tool in the hands of trained
**field agents** that farmers already trust through their cooperatives. The agent generates forecast-based
advice for a farmer's crop, explains it in Kinyarwanda, and then logs whether the farmer actually adopts the
recommended practices over the following weeks.

ALU BSc Software Engineering capstone, by Frida Kayiranga.

## What it does

| Feature | Details |
|---|---|
| **Role-based accounts** | Admin, Field Agent, Cooperative Lead. Agents see only their farmers; leads see their cooperative. |
| **Farmer registry** | Name, phone, gender, village/cell/sector, crops, plot size. Consent is required before registration. |
| **Climate advisory** | 7-day forecast for the farmer's sector ([Open-Meteo](https://open-meteo.com/)) + crop rules → up to 5 ranked practices, in **English and Kinyarwanda**. |
| **Optional AI wording** | If an Anthropic API key is set, an LLM rewrites the rule output as a short message to read to the farmer. It may not add new practices or chemicals. Without a key, the rule text is used. |
| **Practice tracking** | Each visit is logged as adopted / partly / not adopted, and marked as *verified* (seen on the farm) or farmer-reported. Full history is kept. |
| **Pilot dashboard** | Farmers reached, advice delivered, adoption by practice, agent activity, and progress against the pilot targets (Objective 3: 70% of farmers with a practice update; Objective 4: 75% satisfaction). |

**Pilot scope:** crops are maize, beans and Irish potatoes; the practices are mulching, rainwater harvesting,
drainage/anti-erosion trenches, agroforestry, intercropping, planting timing, tolerant seed, compost, ridging
and crop checks.

> ⚠️ The advisory rules (`backend/services/rules.js`) and Kinyarwanda texts are a first draft. They must be
> reviewed by an agricultural extension expert and a native speaker before the pilot.

## How the advice is made

```
Farmer (sector, crop)
   │
   ├─► Open-Meteo 7-day forecast ─► signals: heavy rain / dry spell / heat
   │
   └─► Rules engine (season + signals + crop) ─► ranked practices (EN + RW)
                                                   │
                                                   ├─► optional LLM wording (no new advice)
                                                   └─► saved as Advisory + "recommended" practice logs
```

The rules are plain, testable code with no machine learning. This keeps advice explainable and easy for an expert to review.

## Tech stack

- **Frontend:** React 18 (Create React App), React Router, Axios
- **Backend:** Node.js, Express, Mongoose, JWT auth, bcrypt
- **Database:** MongoDB (local or Atlas)
- **External:** Open-Meteo (weather, no key), Anthropic API (optional)
- **CI:** GitHub Actions runs backend tests and a production frontend build

## Project structure

```
backend/
  config/catalog.js       crops, practices, sectors, roles
  services/rules.js       advisory rules engine (pure, tested)
  services/weather.js     Open-Meteo forecast + summary
  services/llm.js         optional AI wording with safe fallback
  services/stats.js       pilot metrics (pure, tested)
  models/                 User, Farmer, Advisory, PracticeLog
  routes/                 auth, users, catalog, farmers, advisories, practice-logs, dashboard
  scripts/seed.js         demo data
  tests/                  node:test unit + HTTP tests
frontend/src/
  pages/                  Landing, Login, Dashboard, Farmers, FarmerDetail, Users
  AuthContext.js, api.js
```

## Run it locally

You need **Node.js 18+** and **MongoDB** running locally, or a free MongoDB Atlas cluster.

```bash
# 1. Backend
cd backend
npm install
cp .env.example .env        # set MONGODB_URI and JWT_SECRET
npm run seed                # demo data (wipes existing data!)
npm run dev                 # http://localhost:5000

# 2. Frontend (new terminal)
cd frontend
npm install
npm start                   # http://localhost:3000
```

**Demo logins** (after seeding). The password is `EcoRise2027!` unless you set `SEED_PASSWORD`:

| Role | Email |
|---|---|
| Admin | admin@ecorise.rw |
| Cooperative Lead | lead@ecorise.rw |
| Field Agents | agent1@ecorise.rw … agent5@ecorise.rw |

Run the tests with `cd backend && npm test`.

## API summary

All routes except login and health need `Authorization: Bearer <token>`.

| Method | Route | Who |
|---|---|---|
| POST | `/api/auth/login` | everyone |
| GET | `/api/auth/me` | signed in |
| GET/POST/PATCH | `/api/users` | admin |
| GET | `/api/catalog` | signed in |
| GET/POST | `/api/farmers` | list: all roles (scoped) · create: agent, admin |
| GET/PATCH/DELETE | `/api/farmers/:id` | scoped · delete: admin (removes all the farmer's data) |
| GET/POST | `/api/advisories` | list: scoped · generate: agent, admin |
| PATCH | `/api/advisories/:id/deliver` · `/feedback` | agent, admin |
| GET/POST | `/api/practice-logs` | list: scoped · log visit: agent, admin |
| GET | `/api/dashboard` | scoped metrics |

## Deployment

- **Backend:** Render or Railway. Set `MONGODB_URI` (Atlas), `JWT_SECRET`, `CORS_ORIGIN` (your frontend URL) and `NODE_ENV=production`.
- **Frontend:** Netlify or Vercel. Set `REACT_APP_API_URL` to the backend URL (without `/api`).

## Data & ethics

- Farmer consent is required (and dated) before registration.
- Agents only see their own farmers. An admin can delete a farmer and all their records if consent is withdrawn.
- Passwords are hashed and never returned by the API.
- No farmer-facing app: farmers interact only through their agent.

## Out of scope (future work)

Offline mode, voice/USSD access, direct farmer app, IoT sensors, market/finance integration, and full-season adoption tracking.
