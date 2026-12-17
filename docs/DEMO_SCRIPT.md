# Capstone demo script (about 7 minutes)

**Before you start:** open the live site 5 minutes early so the free server is awake. Log in once on each
account in separate browser windows (or private windows) so you can switch quickly.

## 1. The problem (1 min, landing page)

- Fewer than 10% of farmers in Sub-Saharan Africa use digital farm tools. Most direct-to-farmer apps assume a
  smartphone, mobile data and digital literacy.
- EcoRise puts the tool in the hands of **field agents farmers already trust**, and measures whether
  advice turns into **real practice change**, not just how much advice is sent.

## 2. The agent's day (3 min, log in as `agent1@ecorise.rw`)

1. **Dashboard:** "This is Agent Aline's view. She only sees her own farmers."
2. **Farmers → + Register farmer:** fill in a farmer live. Point out that **consent is required** before saving.
3. Open the new farmer → **Generate advice**:
   - The forecast numbers are **live for the sector** (Open-Meteo).
   - The weather signals (heavy rain / dry spell / heat) drive the ranked practices.
   - Toggle **Kinyarwanda / English**: the agent reads it to the farmer in Kinyarwanda.
4. **Mark as delivered**, then record the farmer's **rating** (1 to 5).
5. **Log a farm visit:** choose a practice, select *Adopted*, tick **"I saw this on the farm myself"**.
   "This is the difference: adoption is **verified by the agent**, not self-reported."

## 3. The cooperative's view (1.5 min, log in as `lead@ecorise.rw`)

- **Objective 3** progress bar: % of farmers with a practice update vs the 70% target.
- **Objective 4**: satisfaction from farmer ratings vs the 75% target.
- **Adoption by practice**: which practices farmers actually take up, and how many were verified.
- **Agent activity**: which agents need support.

## 4. How it works & why it's trustworthy (1 min)

- Advice comes from **transparent rules** (season + 7-day forecast + crop) that an extension expert can review,
  not a black box. The optional AI may only *reword* the advice; it cannot add new advice.
- Role-based access, hashed passwords, consent recorded, data deletion if consent is withdrawn.
- Automated tests for the rules engine and the pilot metrics (`npm test`).

## 5. Limits & next steps (30 s)

Six-week pilot = early adoption only. Future work: expert-validated rules, offline mode, USSD/voice for farmers,
and full-season tracking.

## Likely questions

| Question | Short answer |
|---|---|
| Why not use machine learning? | No local labelled data yet; rules are explainable and expert-reviewable. Data from the pilot could train a model later. |
| What if there's no internet? | The forecast falls back to crop-only advice; offline mode is future work. |
| How do you know adoption is real? | Each log is marked *verified on the farm* or *farmer-reported*, and the dashboard shows both. |
| Who validates the advice? | An agricultural extension expert reviews `rules.js` (Objective 1). |
| Why agents, not farmers? | Smartphone and data access are low; agents are already trusted through cooperatives. |
