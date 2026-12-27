# EcoRise

**Weekly climate advice by SMS for Rwandan smallholder farmers, with replies that show which practices are really used.**

Most climate advisory apps assume farmers own a smartphone and mobile data. EcoRise uses the simplest tool
farmers already have: **SMS on a basic phone**. A farmer joins by sending `ECORISE`, chooses Kinyarwanda or
English, their crops and their sector, and agrees to take part. Every week EcoRise reads the 7-day weather
forecast for their sector and sends the most important climate-smart practice for their crop. The farmer
replies `1`, `2` or `3` to say whether they did it, then rates the advice. Their cooperative follows adoption
and satisfaction on a web dashboard.

ALU BSc Software Engineering capstone, by Frida Kayiranga.

## What it does

| Feature | Details |
|---|---|
| **Sign up by SMS** | `ECORISE` → language → crops → sector → consent (`YES`/`YEGO`). Wrong answers repeat the question. |
| **Weekly advice by SMS** | 7-day forecast for the farmer's sector ([Open-Meteo](https://open-meteo.com/)) + crop rules → the top practice, in the farmer's language. Crops rotate week by week. |
| **Replies** | `1` Yes, `2` Partly, `3` Not yet, then a rating from `1` to `5`. Saved as practice updates (farmer-reported) and satisfaction (Objective 4). |
| **Keywords** | `ADVICE`/`INAMA` for advice now, `STOP`/`HAGARIKA` to stop messages, `ECORISE` to start again, `HELP`/`UBUFASHA`. |
| **Cooperative dashboard** | Farmers reached, advice sent, adoption by practice, satisfaction, and progress against the pilot targets (Objective 3: 70% of farmers reply about a practice; Objective 4: 75% satisfaction). One button sends this week's advice to everyone. |
| **Phone simulator** | Try or demo the whole SMS service inside the website, without sending real SMS. |
| **Farmer pages** | Profile, advice history (all practices, EN/RW), practice tracking, and the full SMS conversation. Staff can also add farmers and record updates seen on the farm. |
| **Roles** | Admin and Cooperative Lead (sees their cooperative). An optional Field Agent role sees only their own farmers. |

**Pilot scope:** crops are maize, beans and Irish potatoes; practices are mulching, rainwater harvesting,
drainage/anti-erosion trenches, agroforestry, intercropping, planting timing, tolerant seed, compost, ridging
and crop checks.

> **Note:** The advisory rules (`backend/services/rules.js`) and all Kinyarwanda texts
> (`backend/services/sms/texts.js`) are a first draft. They must be reviewed by an agricultural extension expert
> and a native speaker before the pilot.

## How it works

```
Farmer's basic phone ──SMS──► Africa's Talking ──► /api/sms/incoming
                                                        │
                                         conversation (sign-up, replies, keywords)
                                                        │
      Open-Meteo 7-day forecast ─► rules engine (season + weather + crop) ─► top practice
                                                        │
Farmer's basic phone ◄──SMS── Africa's Talking ◄── advice + "Did you do it? 1/2/3"
                                                        │
                         Cooperative dashboard ◄── replies, adoption, ratings
```

The rules are plain, tested code with no machine learning, so the advice is explainable and easy for an
expert to review. The SMS conversation is a pure function (`backend/services/sms/conversation.js`) with its
own tests.

## Tech stack

- **Frontend:** React 18 (Create React App), React Router, Axios
- **Backend:** Node.js, Express, Mongoose, JWT auth, bcrypt
- **Database:** MongoDB (local or Atlas)
- **SMS:** Africa's Talking (sandbox or live); without it, messages show in the phone simulator only
- **Weather:** Open-Meteo (no key needed)
- **CI:** GitHub Actions runs backend tests and a production frontend build

## Project structure

```
backend/
  config/catalog.js         crops, practices, sectors, languages, roles
  services/rules.js         advisory rules engine (pure, tested)
  services/weather.js       Open-Meteo forecast + summary
  services/advice.js        creates advice and sends it by SMS
  services/sms/             conversation (pure, tested), texts (EN/RW), provider, incoming SMS
  services/stats.js         pilot metrics (pure, tested)
  models/                   User, Farmer, Advisory, PracticeLog, SmsMessage
  routes/                   auth, users, catalog, farmers, advisories, practice-logs, dashboard, sms
  scripts/seed.js           demo data
  tests/                    node:test unit + HTTP tests
frontend/src/
  pages/                    Landing, Login, Dashboard, Farmers, FarmerDetail, Phone, Users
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

Then open **Phone simulator**, use a new test number and send `ECORISE` to try the sign-up.

Run the tests with `cd backend && npm test`.

## Real SMS with Africa's Talking

1. Create an account at africastalking.com. The **sandbox** is free and has its own phone simulator.
2. In Render (backend) set `SMS_PROVIDER=africastalking`, `AT_USERNAME` (`sandbox` for testing),
   `AT_API_KEY`, and `SMS_WEBHOOK_KEY` (any long random text).
3. In Africa's Talking, under **SMS → Callback URLs → Incoming Messages**, enter
   `https://YOUR-BACKEND.onrender.com/api/sms/incoming?key=YOUR_SMS_WEBHOOK_KEY`.
4. For live SMS to real phones you need a production account, a sender ID or short code, and SMS credit.

**Weekly sending:** press **Send this week's advice by SMS** on the dashboard, or have a scheduler
(for example a GitHub Actions schedule) call `POST /api/sms/weekly?key=YOUR_CRON_KEY` once a week.

## API summary

All routes except login, health and the SMS callbacks need `Authorization: Bearer <token>`.

| Method | Route | Who |
|---|---|---|
| POST | `/api/auth/login` | everyone |
| GET/POST/PATCH | `/api/users` | admin |
| GET/POST | `/api/farmers` | scoped · add: staff |
| GET/PATCH/DELETE | `/api/farmers/:id` | scoped · delete: admin (removes all the farmer's data and SMS) |
| GET/POST | `/api/advisories` | scoped · generate (optionally `sendSms: true`): staff |
| GET/POST | `/api/practice-logs` | scoped · record update: staff |
| GET | `/api/dashboard` | scoped metrics |
| POST | `/api/sms/incoming?key=` | Africa's Talking callback |
| POST | `/api/sms/weekly?key=` | scheduler |
| POST | `/api/sms/simulate` | admin, coop lead (phone simulator) |
| GET | `/api/sms/messages?farmerId=` or `?phone=` | scoped |
| POST | `/api/sms/send/:farmerId`, `/api/sms/broadcast` | staff |

## Deployment

Free setup: MongoDB Atlas + Render (backend, `render.yaml` included) + Vercel (frontend).
Step-by-step guide: [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). Presentation walkthrough: [docs/DEMO_SCRIPT.md](docs/DEMO_SCRIPT.md).

## Data & ethics

- Farmers must reply `YES`/`YEGO` before they get advice, and can send `STOP` at any time; after that,
  EcoRise sends them nothing until they send `ECORISE` again.
- Only the farmer's cooperative sees their data. An admin can delete a farmer and all their records and SMS.
- Passwords are hashed and never returned by the API.
- SMS replies are self-reported, which the dashboard shows separately from updates seen on the farm.

## Out of scope (future work)

USSD menus, voice messages in Kinyarwanda, more languages (French, Swahili) and countries, IoT sensors,
market/finance integration, and full-season adoption tracking.
