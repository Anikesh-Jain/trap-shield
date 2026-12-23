import React from 'react';
import './GlobalPages.css';

export function HowItWorksPage({ onStartScan, onOpenResources }) {
  return (
    <div className="gp-container">
      <div className="gp-hero-card">
        <span className="gp-badge">ARCHITECTURE &amp; METHODOLOGY</span>
        <h1 className="gp-title">How <span className="gp-accent">TRAPSHIELD</span> Detects Threats</h1>
        <p className="gp-lead">
          TRAPSHIELD evaluates suspicious SMS messages, URLs, and recruitment offers using deterministic, explainable heuristic rules—without ever visiting submitted links or transmitting guest data to third-party servers.
        </p>
        <div className="gp-actions">
          <button type="button" className="gp-btn-primary" onClick={onStartScan}>
            Launch Scan Center →
          </button>
          <button type="button" className="gp-btn-outline" onClick={onOpenResources}>
            Explore Safety Resources
          </button>
        </div>
      </div>

      <div className="gp-steps-grid">
        <article className="gp-step-card">
          <span className="gp-step-num">01</span>
          <h2 className="gp-step-title">Offline Structural &amp; Lexical Inspection</h2>
          <p className="gp-step-desc">
            Submitted URLs are parsed strictly as text for raw IP hosts, punycode homoglyphs, deceptive `@` credentials, deep subdomains, and high-risk TLDs. TRAPSHIELD never fetches or resolves target URLs over the network.
          </p>
        </article>

        <article className="gp-step-card">
          <span className="gp-step-num">02</span>
          <h2 className="gp-step-title">Explainable Risk Scoring (0–100)</h2>
          <p className="gp-step-desc">
            Matched indicators across urgency, impersonation, payment requests, and credential theft are combined using category diminishing returns and clamped to a transparent 0–100 severity score—never an opaque black-box guess.
          </p>
        </article>

        <article className="gp-step-card">
          <span className="gp-step-num">03</span>
          <h2 className="gp-step-title">Evidence &amp; Safe Action Guide</h2>
          <p className="gp-step-desc">
            Every flagged scan highlights the exact triggering phrases or URL tokens alongside tailored defensive steps and containment guidance if you have already clicked, replied, or sent funds.
          </p>
        </article>
      </div>

      <div className="gp-privacy-strip">
        <div>
          <h3 className="gp-strip-title">Zero Guest Retention &amp; 90-Day Registered Archive</h3>
          <p className="gp-strip-desc">
            Anonymous guest scans are never written to the database. Authenticated users get a personal scan history with automatic 90-day MongoDB TTL expiration.
          </p>
        </div>
        <button type="button" className="gp-btn-outline" onClick={onStartScan}>
          Try a Live Scan
        </button>
      </div>
    </div>
  );
}

export function ResourcesPage({ onOpenAwareness, onOpenReport, onOpenPrivacy }) {
  return (
    <div className="gp-container">
      <div className="gp-hero-card">
        <span className="gp-badge">CITIZEN SAFETY RESOURCES</span>
        <h1 className="gp-title">Cybersecurity <span className="gp-accent">Resources</span> &amp; Playbooks</h1>
        <p className="gp-lead">
          Practical guides, emergency containment checklists, and reporting channels to help citizens recognize and recover from online fraud.
        </p>
      </div>

      <div className="gp-steps-grid">
        <article className="gp-step-card">
          <span className="gp-tag">PLAYBOOK</span>
          <h2 className="gp-step-title">Scam Awareness Hub</h2>
          <p className="gp-step-desc">
            Browse searchable guides covering Phishing, Fake Jobs, UPI/QR Fraud, Fake Shopping Deals, Authority Impersonation, and Investment Scams.
          </p>
          <button type="button" className="gp-card-link" onClick={onOpenAwareness}>
            Open Awareness Hub →
          </button>
        </article>

        <article className="gp-step-card">
          <span className="gp-tag">INCIDENT RESPONSE</span>
          <h2 className="gp-step-title">Report a Scam</h2>
          <p className="gp-step-desc">
            Submit suspicious messages, URLs, or recruitment pitches directly to your personal report tracker for authorized administrator review.
          </p>
          <button type="button" className="gp-card-link" onClick={onOpenReport}>
            Go to Scam Reporting →
          </button>
        </article>

        <article className="gp-step-card">
          <span className="gp-tag">TRANSPARENCY</span>
          <h2 className="gp-step-title">Privacy &amp; Data Retention</h2>
          <p className="gp-step-desc">
            Review TRAPSHIELD’s zero-retention guest policy, 90-day registered scan TTL, and immutable admin audit logging commitments.
          </p>
          <button type="button" className="gp-card-link" onClick={onOpenPrivacy}>
            View Privacy Policy →
          </button>
        </article>
      </div>
    </div>
  );
}
