# Capstone demo script (about 7 minutes)

**Before you start:** open the live site 5 minutes early so the free server is awake. Log in as
`lead@ecorise.rw` in one window. If you set up the Africa's Talking sandbox, open its phone simulator too.

## 1. The problem (1 min, home page)

- Rwandan smallholders depend on rain that is getting harder to predict.
- Fewer than 1 in 10 farmers in Sub-Saharan Africa use any digital farm tool; most apps assume a smartphone
  and mobile data.
- EcoRise uses SMS on a basic phone, and measures whether advice turns into **practice change**, not just how
  many messages were sent.
- Toggle the sample conversation between Kinyarwanda and English.

## 2. A farmer joins (2.5 min, Phone simulator)

1. Click **New number**, then send `ECORISE`.
2. Reply `1` (Kinyarwanda), `1,2` (maize and beans), `1` (Bumbogo), then `YEGO`.
3. The farmer immediately gets this week's advice, based on the **live forecast** for Bumbogo.
4. Reply `1` (I did it), then `5` (very useful).
5. Show `INAMA` (advice now) and `HAGARIKA` (stop): after STOP, EcoRise sends nothing.

## 3. The cooperative's view (2 min, Dashboard)

- **Objective 3**: % of farmers who replied about a practice, against the 70% target.
- **Objective 4**: satisfaction from SMS ratings, against the 75% target.
- **Adoption by practice**: which practices farmers actually take up.
- Click **Send this week's advice by SMS** to show weekly sending to everyone.
- Open the new farmer from **Farmers** to show their profile, advice history and full SMS conversation.

## 4. How it works and why it's trustworthy (1 min)

- Advice comes from **transparent rules** (season + 7-day forecast + crop) that an extension expert can review,
  not a black box.
- Consent by SMS, STOP at any time, only the cooperative sees the data.
- Automated tests for the SMS conversation, the rules engine and the pilot metrics (`npm test`).

## 5. Limits and next steps (30 s)

Six-week pilot = early adoption only, and SMS replies are self-reported. Next: expert-validated rules,
spot checks on farms, USSD and voice in Kinyarwanda, more languages and countries.

## Likely questions

| Question | Short answer |
|---|---|
| Why SMS and not an app? | It works on any phone, with no data or app to install, which fits most rural households. |
| How do you know adoption is real? | Replies are self-reported; the dashboard separates them from updates seen on the farm, and the pilot adds spot checks. |
| Who validates the advice? | An agricultural extension expert reviews `rules.js` (Objective 1). |
| What does SMS cost? | A few francs per message through Africa's Talking; the sandbox is free for testing. |
| Why not machine learning? | No local labelled data yet; rules are explainable. Pilot data could train a model later. |
| What if a farmer sends something unexpected? | They get a short help message; during sign-up the question is repeated. |
