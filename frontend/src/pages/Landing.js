import React from 'react';
import { Link } from 'react-router-dom';
import './Landing.css';

function Landing() {
  return (
    <div className="landing-container">
      {/* Hero Section */}
      <header className="hero-section">
        <div className="hero-content">
          <h1 className="hero-title">🌍 EcoRise</h1>
          <h2 className="hero-subtitle">Climate Advisory for Rwandan Smallholder Farmers</h2>
          <p className="hero-description">
            A digital platform connecting field agents with farmers to provide personalized 
            climate advice, track sustainable practices, and build resilience against 
            unpredictable weather patterns.
          </p>
          <div className="hero-buttons">
            <Link to="/login" className="btn btn-primary">
              Platform Login
            </Link>
            <a href="#features" className="btn btn-secondary">
              View Features
            </a>
          </div>
        </div>
        <div className="hero-image">
          <div className="image-placeholder">
            <div className="placeholder-text">Field Agent Interface</div>
          </div>
        </div>
      </header>

      {/* Problem Statement */}
      <section className="problem-section">
        <h2 className="section-title">The Challenge in Rwandan Agriculture</h2>
        <p className="section-subtitle">
          Most Rwandan farmers are smallholders, and they face increasing climate risks 
          that threaten food security and livelihoods.
        </p>
        <div className="problem-cards">
          <div className="problem-card">
            <div className="problem-icon">🌦️</div>
            <h3>Unpredictable Weather</h3>
            <p>Changing rainfall patterns and extreme weather events disrupt planting seasons and reduce crop yields</p>
          </div>
          <div className="problem-card">
            <div className="problem-icon">📊</div>
            <h3>Limited Advisory Access</h3>
            <p>Farmers lack timely, personalized climate advice tailored to their specific crops and locations</p>
          </div>
          <div className="problem-card">
            <div className="problem-icon">👨🌾</div>
            <h3>Practice Adoption Gaps</h3>
            <p>Low adoption rates of climate-smart practices due to knowledge barriers and tracking challenges</p>
          </div>
          <div className="problem-card">
            <div className="problem-icon">⏱️</div>
            <h3>Inefficient Monitoring</h3>
            <p>Field agents use paper-based systems, making it difficult to track farmer progress at scale</p>
          </div>
        </div>
      </section>

      {/* Solution Section */}
      <section className="solution-section">
        <h2 className="section-title">Our Solution: Agent-Assisted Climate Advisory</h2>
        <p className="section-subtitle">
          EcoRise bridges the gap between climate science and smallholder farmers through 
          trained field agents equipped with digital tools.
        </p>
        <div className="solution-steps">
          <div className="solution-step">
            <div className="step-number">1</div>
            <h3>Field Agent Training</h3>
            <p>Agents receive training on climate-smart practices and digital data collection</p>
          </div>
          <div className="solution-step">
            <div className="step-number">2</div>
            <h3>Farmer Registration</h3>
            <p>Agents register farmers with digital profiles including crops, location, and practices</p>
          </div>
          <div className="solution-step">
            <div className="step-number">3</div>
            <h3>Regular Visits & Advisory</h3>
            <p>Agents provide personalized climate advice during scheduled farm visits</p>
          </div>
          <div className="solution-step">
            <div className="step-number">4</div>
            <h3>Progress Tracking</h3>
            <p>Digital tracking of practice adoption, challenges, and impact over time</p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="features-section">
        <h2 className="section-title">Platform Features</h2>
        <p className="section-subtitle">
          Built features that are currently operational in the platform
        </p>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🌱</div>
            <h3>Crop Climate Advisory</h3>
            <p>Advice for maize, beans and Irish potatoes based on the 7-day forecast, in English and Kinyarwanda</p>
            <div className="feature-status status-built">Built & Working</div>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🌦️</div>
            <h3>Sector Weather Forecasts</h3>
            <p>Rainfall, dry-spell and heat signals for each pilot sector</p>
            <div className="feature-status status-built">Built & Working</div>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📈</div>
            <h3>Pilot Dashboard</h3>
            <p>Adoption rates, agent activity and farmer satisfaction against the pilot targets</p>
            <div className="feature-status status-built">Built & Working</div>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Practice Tracking</h3>
            <p>Digital monitoring of sustainable farming practice adoption</p>
            <div className="feature-status status-built">Built & Working</div>
          </div>
          <div className="feature-card">
            <div className="feature-icon">👨🌾</div>
            <h3>Farmer Profiles</h3>
            <p>Digital records for farmers including crops, location, and history</p>
            <div className="feature-status status-built">Built & Working</div>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📱</div>
            <h3>Agent Interface</h3>
            <p>Mobile-friendly tools for field agents to record visits and data</p>
            <div className="feature-status status-built">Built & Working</div>
          </div>
        </div>
      </section>

      {/* 12-Week Plan Section */}
      <section className="plan-section">
        <h2 className="section-title">12-Week Pilot Implementation Plan</h2>
        <p className="section-subtitle">
          Proposed timeline for pilot deployment with 5 field agents and 100-150 farmers
        </p>
        <div className="plan-timeline">
          <div className="plan-phase">
            <div className="phase-marker">
              <div className="phase-dot"></div>
            </div>
            <div className="phase-content">
              <h4 className="phase-title">Weeks 1-2: Agent Training & Setup</h4>
              <p className="phase-details">
                Train 5 field agents on platform use, climate-smart practices, and data collection protocols.
                Set up digital devices and accounts.
              </p>
            </div>
          </div>
          <div className="plan-phase">
            <div className="phase-marker">
              <div className="phase-dot"></div>
            </div>
            <div className="phase-content">
              <h4 className="phase-title">Weeks 3-4: Farmer Registration</h4>
              <p className="phase-details">
                Register 100-150 smallholder farmers across 2-3 cooperatives. 
                Create digital profiles with crop information, location data, and baseline practices.
              </p>
            </div>
          </div>
          <div className="plan-phase">
            <div className="phase-marker">
              <div className="phase-dot"></div>
            </div>
            <div className="phase-content">
              <h4 className="phase-title">Weeks 5-8: Advisory Delivery</h4>
              <p className="phase-details">
                Agents conduct bi-weekly farm visits, relay forecast-based climate advice generated by EcoRise, 
                and track practice adoption through the platform.
              </p>
            </div>
          </div>
          <div className="plan-phase">
            <div className="phase-marker">
              <div className="phase-dot"></div>
            </div>
            <div className="phase-content">
              <h4 className="phase-title">Weeks 9-12: Monitoring & Evaluation</h4>
              <p className="phase-details">
                Collect feedback from farmers and agents, analyze adoption rates, 
                measure impact on yields and practices, and prepare scalability report.
              </p>
            </div>
          </div>
        </div>
        <div style={{textAlign: 'center', marginTop: '2rem', fontStyle: 'italic', color: '#666'}}>
          <p>Note: This pilot is planned for implementation pending grant approval.</p>
        </div>
      </section>

      {/* Expected Impact Section */}
      <section className="impact-section">
        <h2 className="section-title">Expected Impact (Pilot Phase)</h2>
        <p className="section-subtitle">
          Based on similar digital agriculture interventions and platform capabilities
        </p>
        <div className="impact-stats">
          <div className="impact-stat">
            <div className="impact-number">100-150</div>
            <div className="impact-label">Farmers Reached</div>
            <p>Smallholder farmers across 2-3 cooperatives</p>
          </div>
          <div className="impact-stat">
            <div className="impact-number">5</div>
            <div className="impact-label">Field Agents</div>
            <p>Trained and equipped with digital tools</p>
          </div>
          <div className="impact-stat">
            <div className="impact-number">15-20%</div>
            <div className="impact-label">Yield Improvement</div>
            <p>Expected increase through climate-smart advice</p>
          </div>
          <div className="impact-stat">
            <div className="impact-number">40%</div>
            <div className="impact-label">Time Saved</div>
            <p>Reduction in agent administrative work</p>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="contact-section">
        <h2 className="section-title">Contact & Project Information</h2>
        <div className="contact-info">
          <div className="contact-name">Frida Kayiranga</div>
          <div className="contact-email">
            <a href="mailto:f.kayiranga@alustudent.com">f.kayiranga@alustudent.com</a>
          </div>
          <p className="contact-note">
            ALX Software Engineering Student | Project Developer<br />
            This project is developed as part of the ALX Africa Software Engineering program, 
            with the goal of addressing climate resilience in Rwandan agriculture through technology.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-content">
          <div className="footer-brand">
            <h3>🌍 EcoRise</h3>
            <p>Climate Advisory Platform for Rwandan Smallholder Farmers</p>
          </div>
          <div className="footer-links">
            <a href="#features">Features</a>
            <Link to="/login">Platform Login</Link>
            <a href="https://github.com/code2811/ecorise-climate-app" target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href="mailto:f.kayiranga@alustudent.com">Contact</a>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2024 EcoRise | ALX Software Engineering Capstone Project | Built for climate resilience in Rwandan agriculture</p>
        </div>
      </footer>
    </div>
  );
}

export default Landing;