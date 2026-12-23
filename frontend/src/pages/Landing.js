import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './Landing.css';

// A sample of the advice card agents see in the app (static, for the home page).
const SAMPLE = {
  en: {
    title: 'Maize · Bumbogo',
    forecast: 'Next 7 days: 86 mm rain, 2 heavy-rain days',
    signal: 'Heavy rain',
    recs: [
      ['high', 'Drainage & anti-erosion trenches', 'Clear drainage channels and repair trenches before the rain.'],
      ['medium', 'Intercropping', 'Intercrop maize with beans to cover the soil and spread the risk.'],
      ['low', 'Agroforestry', 'Plant trees on field boundaries for shade, soil protection and fodder.'],
    ],
  },
  rw: {
    title: 'Ibigori · Bumbogo',
    forecast: 'Iminsi 7 iri imbere: imvura ya mm 86, iminsi 2 y\u2019imvura nyinshi',
    signal: 'Imvura nyinshi',
    recs: [
      ['high', "Imirwanyasuri n'imiyoboro y'amazi", "Sukura imiyoboro y'amazi kandi usane imirwanyasuri mbere y'imvura."],
      ['medium', 'Kuvanga imyaka', "Vanga ibigori n'ibishyimbo kugira ngo ubutaka butwikirwe."],
      ['low', "Gutera ibiti bivangwa n'imyaka", "Tera ibiti ku mbibi z'umurima bitanga igicucu kandi birinda ubutaka."],
    ],
  },
};
const PRIORITY = { high: 'Do first', medium: 'This season', low: 'Long term' };

function AdviceCard() {
  const [lang, setLang] = useState('rw');
  const s = SAMPLE[lang];
  return (
    <figure className="advice-card" aria-label="Example of advice in the EcoRise app">
      <div className="advice-top">
        <div>
          <div className="advice-title">{s.title}</div>
          <div className="advice-forecast">{s.forecast}</div>
        </div>
        <div className="lang-switch" role="group" aria-label="Language">
          <button type="button" aria-pressed={lang === 'rw'} onClick={() => setLang('rw')}>RW</button>
          <button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>EN</button>
        </div>
      </div>
      <span className="signal">{s.signal}</span>
      <ol className="advice-list">
        {s.recs.map(([p, name, text]) => (
          <li key={name}>
            <span className={`prio prio-${p}`}>{PRIORITY[p]}</span>
            <strong>{name}</strong>
            <span>{text}</span>
          </li>
        ))}
      </ol>
      <figcaption className="advice-foot">
        <span className="dot" aria-hidden="true" /> Relayed to the farmer · Adopted, seen on the farm
      </figcaption>
    </figure>
  );
}

const STEPS = [
  ['Register', 'The field agent registers a farmer with their crops, plot and village, after the farmer gives consent.'],
  ['Advise', "EcoRise reads the 7-day forecast for the farmer's sector and turns it into ranked practices for their crop."],
  ['Relay', 'The agent explains the advice in Kinyarwanda during the visit, and marks it as delivered.'],
  ['Follow up', 'On the next visit the agent records whether each practice was adopted, and whether they saw it on the farm.'],
];

const FEATURES = [
  ['Advice for each farm', 'Maize, beans and Irish potatoes, based on the forecast for the sector and the season.', 'M4 18c4-1 6-5 8-12 2 7 4 11 8 12M12 6v14'],
  ['English and Kinyarwanda', 'Every recommendation is written in both languages, so agents can read it aloud.', 'M4 6h10M9 4v2c0 5-3 9-6 10M7 10c1 2 4 4 7 5M13 20l4-9 4 9M14.5 17h5'],
  ['Practice tracking', 'Adopted, partly adopted or not adopted, marked as verified or farmer-reported.', 'M5 12l4 4 10-10'],
  ['Cooperative dashboard', 'Adoption by practice, agent activity and farmer satisfaction against the pilot targets.', 'M4 20V10M10 20V4M16 20v-7M22 20H2'],
  ['Roles and consent', 'Agents see only their farmers, leads see their cooperative, and consent is recorded.', 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z'],
  ['No smartphone needed', 'Farmers only talk to their agent. The agent carries the app.', 'M8 3h8v18H8zM11 18h2'],
];

function Icon({ d }) {
  return (
    <svg className="feature-icon" viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export default function Landing() {
  return (
    <div className="landing">
      <header className="top">
        <Link to="/" className="top-brand" aria-label="EcoRise home">
          <img src="/logo-mark.png" alt="" /> EcoRise
        </Link>
        <nav className="top-links" aria-label="Main">
          <a href="#how">How it works</a>
          <a href="#features">Features</a>
          <a href="#pilot">Pilot</a>
          <Link to="/login" className="btn btn-small">Sign in</Link>
        </nav>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <img src="/logo.png" alt="EcoRise" className="hero-logo" />
          <h1>Climate advice that reaches the farm</h1>
          <p className="lead">
            EcoRise helps field agents give Rwandan smallholder farmers advice based on the weather forecast,
            in Kinyarwanda, and then follows up on whether the practices are really used.
          </p>
          <div className="hero-actions">
            <Link to="/login" className="btn">Sign in to EcoRise</Link>
            <a href="#how" className="btn btn-ghost">See how it works</a>
          </div>
        </div>
        <AdviceCard />
        <svg className="terraces" viewBox="0 0 1440 160" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 70 C240 30 480 40 720 70 S1200 110 1440 60 V160 H0Z" fill="#CFE5B8" />
          <path d="M0 100 C260 70 520 80 760 104 S1200 130 1440 96 V160 H0Z" fill="#9CCB6E" />
          <path d="M0 128 C300 104 560 112 800 132 S1220 150 1440 124 V160 H0Z" fill="#3E8E3A" />
        </svg>
      </section>

      <section className="problem">
        <div className="wrap problem-grid">
          <h2>Good advice exists. It rarely reaches the people who need it.</h2>
          <div className="problem-text">
            <p>
              Most of Rwanda&apos;s farm production comes from smallholders on less than a hectare, and their harvests
              depend on rain that is becoming harder to predict.
            </p>
            <p>
              Digital advisory apps assume each farmer has a smartphone, mobile data and the confidence to use them.
              Fewer than 1 in 10 farmers in Sub-Saharan Africa use any digital farm tool. EcoRise puts the tool
              in the hands of the agents farmers already trust.
            </p>
            <p className="source">Sources: FAO and Rwanda Development Board, cited in Banjo (2024); Shah et al. (2025), World Bank.</p>
          </div>
        </div>
      </section>

      <section id="how" className="how">
        <div className="wrap">
          <h2>How it works</h2>
          <ol className="steps">
            {STEPS.map(([title, text], i) => (
              <li key={title}>
                <span className="step-n" aria-hidden="true">{i + 1}</span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="features" className="features">
        <div className="wrap">
          <h2>What the app does</h2>
          <ul className="feature-list">
            {FEATURES.map(([title, text, d]) => (
              <li key={title}>
                <Icon d={d} />
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="pilot" className="pilot">
        <div className="wrap pilot-grid">
          <div>
            <h2>The pilot</h2>
            <p>
              One sector, 5 trained field agents and 100 to 150 farmers. The pilot measures early adoption of
              climate-smart practices, not a full season.
            </p>
          </div>
          <dl className="targets">
            <div><dt>70%</dt><dd>of registered farmers with at least one practice update</dd></div>
            <div><dt>75%</dt><dd>average farmer satisfaction with the advice</dd></div>
            <div><dt>3</dt><dd>priority crops: maize, beans and Irish potatoes</dd></div>
          </dl>
        </div>
      </section>

      <footer className="foot">
        <div className="wrap foot-grid">
          <div>
            <div className="foot-brand"><img src="/logo-mark.png" alt="" /> EcoRise</div>
            <p>Capstone project by Frida Kayiranga, BSc Software Engineering, African Leadership University (ALU).</p>
          </div>
          <nav className="foot-links" aria-label="Footer">
            <Link to="/login">Sign in</Link>
            <a href="https://github.com/code2811/ecorise-climate-app" target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href="mailto:f.kayiranga@alustudent.com">f.kayiranga@alustudent.com</a>
          </nav>
        </div>
        <p className="wrap copy">© 2026 EcoRise</p>
      </footer>
    </div>
  );
}
