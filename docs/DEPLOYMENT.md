# Putting EcoRise online (free)

You'll end up with three free services:

| Part | Service | Result |
|---|---|---|
| Database | MongoDB Atlas | a connection string |
| Backend | Render | `https://ecorise-backend.onrender.com` (or similar) |
| Frontend | Vercel | `https://ecorise-….vercel.app` |

It takes about 30 minutes the first time.

## 1. Database: MongoDB Atlas

1. Sign up at https://www.mongodb.com/cloud/atlas and create a **free (M0)** cluster.
2. **Database Access** → add a user with a strong password.
3. **Network Access** → add `0.0.0.0/0`. Render's free plan has no fixed IP address, so this is needed.
4. **Connect → Drivers** → copy the connection string and add the database name `ecorise`:
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/ecorise?retryWrites=true&w=majority`

## 2. Load the demo data (from your laptop)

```bash
cd backend
npm install
# Windows PowerShell:
$env:MONGODB_URI="mongodb+srv://...your string..."; npm run seed
# macOS / Linux / Git Bash:
MONGODB_URI="mongodb+srv://...your string..." npm run seed
```

This **wipes** the database and creates the demo accounts. Don't run it again once you have real pilot data.

## 3. Backend: Render

1. Sign up at https://render.com with GitHub.
2. **New → Blueprint**, choose `ecorise-climate-app`. Render reads `render.yaml`.
3. When asked, fill in:
   - `MONGODB_URI`: the Atlas string from step 1
   - `CORS_ORIGIN`: leave empty for now (you fill it in at step 5)
   - `ANTHROPIC_API_KEY`: optional, leave empty to use rule text only
4. Wait for the deploy, then open `https://YOUR-BACKEND.onrender.com/api/health`. It should show `{"ok":true}`.

> The free plan sleeps after 15 minutes of no use, and the first request then takes about 50 seconds.
> **Open the site a few minutes before you present** so it's awake.

## 4. Frontend: Vercel

1. Sign up at https://vercel.com with GitHub → **Add New → Project** → choose the repo.
2. **Root Directory:** `frontend`. Framework: Create React App, which is detected automatically.
3. No environment variables are needed: `frontend/vercel.json` forwards `/api` requests to the Render backend. If your backend URL is different, update it in that file.
4. Deploy, then copy your site URL.

## 5. Connect them

Back in Render → your service → **Environment**:
`CORS_ORIGIN` = your Vercel URL, e.g. `https://ecorise-climate-app.vercel.app`. Save; Render then redeploys.

## 6. Check

Open the Vercel URL → **Sign in** → `lead@ecorise.rw` / `EcoRise2027!`.
Open **Phone simulator** → **New number** → send `ECORISE` and follow the questions. After `YES`, the advice should show live forecast numbers for the sector.

## Real SMS (optional)

See "Real SMS with Africa's Talking" in the README. In Render, add `SMS_PROVIDER`, `AT_USERNAME`, `AT_API_KEY`
and `SMS_WEBHOOK_KEY`, then set the incoming-messages callback URL in Africa's Talking.

## Before the real pilot

- Change the demo passwords, or clear the database and create real accounts from the **Users** page.
- Add your real pilot sector to `backend/config/catalog.js`.
