import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './Landing.css';

// A sample SMS conversation, as a farmer sees it on a basic phone (static, for the home page).
const SAMPLE = {
  rw: [
    ['in', "EcoRise - Ibigori: Imvura nyinshi iteganyijwe mu minsi 7 (mm 86). Sukura imiyoboro y'amazi kandi ucukure cyangwa usane imirwanyasuri mbere y'imvura. Mwabikoze? Subiza 1 Yego, 2 Igice, 3 Ntibirakorwa."],
    ['out', '1'],
    ['in', 'Murakoze! Izi nama zabafashije ku ruhe rugero? Subiza kuva 1 (gake) kugeza 5 (cyane).'],
    ['out', '5'],
    ['in', 'Murakoze ku gitekerezo cyanyu!'],
  ],
  en: [
    ['in', 'EcoRise - Maize: Heavy rain expected in the next 7 days (86 mm). Clear drainage channels and dig or repair anti-erosion trenches before the rain. Did you do it? Reply 1 Yes, 2 Partly, 3 Not yet.'],
    ['out', '1'],
    ['in', 'Thank you! How useful was this advice? Reply 1 (not useful) to 5 (very useful).'],
    ['out', '5'],
    ['in', 'Thank you for your feedback!'],
  ],
};

function SmsCard() {
  const [lang, setLang] = useState('rw');
  return (
    <figure className="sms-card" aria-label="Example of an EcoRise SMS conversation">
      <div className="sms-head">
        <div>
          <div className="sms-name">EcoRise</div>
          <div className="sms-sub">SMS on any phone</div>
        </div>
        <div className="lang-switch" role="group" aria-label="Language">
          <button type="button" aria-pressed={lang === 'rw'} onClick={() => setLang('rw')}>RW</button>
          <button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>EN</button>
        </div>
      </div>
      <div className="sms-body">
        {SAMPLE[lang].map(([dir, text], i) => (
          <p key={i} className={`sms ${dir === 'in' ? 'sms-in' : 'sms-out'}`}>{text}</p>
        ))}
      </div>
      <figcaption className="sms-foot">
        <span className="dot" aria-hidden="true" /> Reply saved: practice adopted, advice rated 5 of 5
      </figcaption>
    </figure>
  );
}

const STEPS = [
  ['Join by SMS', 'The farmer sends ECORISE, then picks a language, their crops and their sector, and agrees to take part.'],
  ['Get weekly advice', "Each week EcoRise reads the 7-day forecast for the farmer's sector and sends the most important practice for their crop."],
  ['Reply', 'The farmer answers 1, 2 or 3 to say whether they did it, then rates the advice from 1 to 5.'],
  ['See what works', 'The cooperative sees replies, adoption and satisfaction on the dashboard, and can send advice to everyone.'],
];

const FEATURES = [
  ['Advice for each farm', 'Maize, beans and Irish potatoes, based on the forecast for the sector and the season.', 'M4 18c4-1 6-5 8-12 2 7 4 11 8 12M12 6v14'],
  ['Kinyarwanda and English', 'Farmers choose their language when they join, and every message follows it.', 'M4 6h10M9 4v2c0 5-3 9-6 10M7 10c1 2 4 4 7 5M13 20l4-9 4 9M14.5 17h5'],
  ['Replies show what works', 'Farmers say whether they adopted each practice, so the cooperative sees real uptake, not just messages sent.', 'M5 12l4 4 10-10'],
  ['Cooperative dashboard', 'Adoption by practice and farmer satisfaction against the pilot targets, plus one button to send weekly advice.', 'M4 20V10M10 20V4M16 20v-7M22 20H2'],
  ['Consent and privacy', 'Farmers agree before they get advice, can send STOP at any time, and only their cooperative sees their data.', 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z'],
  ['Works on any phone', 'No smartphone, app or mobile data needed. A basic phone that can receive SMS is enough.', 'M8 3h8v18H8zM11 18h2'],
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
            EcoRise sends Rwandan smallholder farmers weekly farming advice by SMS, based on the weather forecast,
            in Kinyarwanda or English. Farmers reply to say what they did, so their cooperative can see what works.
          </p>
          <div className="hero-actions">
            <Link to="/login" className="btn">Sign in to EcoRise</Link>
            <a href="#how" className="btn btn-ghost">See how it works</a>
          </div>
        </div>
        <SmsCard />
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
              Fewer than 1 in 10 farmers in Sub-Saharan Africa use any digital farm tool. EcoRise uses the
              simplest tool farmers already have: SMS on a basic phone.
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
              One sector, one cooperative and 100 to 150 farmers who join by SMS. The pilot measures early
              adoption of climate-smart practices, not a full season.
            </p>
          </div>
          <dl className="targets">
            <div><dt>70%</dt><dd>of registered farmers who reply about a practice at least once</dd></div>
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
