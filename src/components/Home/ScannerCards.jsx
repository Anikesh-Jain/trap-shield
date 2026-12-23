import React from 'react';
import { ANALYSIS_TYPES } from '../../detection/types.js';
import './ScannerCards.css';

const CARDS = [
  {
    type: ANALYSIS_TYPES.MESSAGE,
    title: 'Message Scanner',
    description: 'Check suspicious messages for phishing and scams.',
    actionLabel: 'Scan Messages',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z" />
      </svg>
    ),
    actionIcon: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
      </svg>
    ),
    watermark: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
      </svg>
    ),
  },
  {
    type: ANALYSIS_TYPES.URL,
    title: 'URL Inspector',
    description: 'Analyze URLs for malicious patterns and redirects.',
    actionLabel: 'Check Links',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
      </svg>
    ),
    actionIcon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    ),
    watermark: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.1">
        <circle cx="12" cy="12" r="10" />
        <line x1="2" y1="12" x2="22" y2="12" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
    ),
  },
  {
    type: ANALYSIS_TYPES.JOB_OFFER,
    title: 'Job Offer Scanner',
    description: 'Detect fake job offers and suspicious recruitment.',
    actionLabel: 'Verify Jobs',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-2 .89-2 2v11c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-6 0h-4V4h4v2z" />
      </svg>
    ),
    actionIcon: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
      </svg>
    ),
    watermark: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <circle cx="10" cy="13" r="2" />
        <path d="M8 18c0-1.1.9-2 2-2s2 .9 2 2" />
        <line x1="14" y1="13" x2="17" y2="13" />
        <line x1="14" y1="17" x2="17" y2="17" />
      </svg>
    ),
  },
];

export const ScannerCards = React.memo(function ScannerCards({ onSelectScanner }) {
  const rafRef = React.useRef(null);

  React.useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handlePointerMove = (e) => {
    const card = e.currentTarget;
    const clientX = e.clientX;
    const clientY = e.clientY;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = clientX - rect.left;
      const y = clientY - rect.top;

      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);

      if (!reduceMotion) {
        const rx = (((y / rect.height) - 0.5) * -6).toFixed(2);
        const ry = (((x / rect.width) - 0.5) * 6).toFixed(2);
        card.style.setProperty('--tilt-x', `${rx}deg`);
        card.style.setProperty('--tilt-y', `${ry}deg`);
      }
    });
  };

  const handlePointerLeave = (e) => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const card = e.currentTarget;
    card.style.setProperty('--tilt-x', '0deg');
    card.style.setProperty('--tilt-y', '0deg');
  };

  return (
    <section className="ts-scanner-cards-grid" aria-label="Threat Scanners">
      {CARDS.map((card, idx) => (
        <button
          key={card.type}
          type="button"
          className={`ts-scanner-card ts-animate-enter ts-delay-${idx + 3}`}
          onClick={() => onSelectScanner(card.type)}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          {/* Cursor-following spotlight */}
          <span className="ts-card-spotlight" aria-hidden="true" />

          {/* Decorative Watermark */}
          <span className="ts-card-watermark" aria-hidden="true">
            {card.watermark}
          </span>

          <div className="ts-card-top">
            <div className="ts-card-icon-box" aria-hidden="true">
              {card.icon}
            </div>
            <div className="ts-card-text">
              <h2 className="ts-card-title">{card.title}</h2>
              <p className="ts-card-desc">{card.description}</p>
            </div>
          </div>

          <div className="ts-card-bottom">
            <span className="ts-card-action-label">
              <span className="ts-card-action-icon" aria-hidden="true">
                {card.actionIcon}
              </span>
              <span>{card.actionLabel}</span>
            </span>

            <span className="ts-card-arrow-circle" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </span>
          </div>
        </button>
      ))}
    </section>
  );
});
