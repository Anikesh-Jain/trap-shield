import React from 'react';
import './HeroSection.css';

export function HeroSection({ onStartScanning, onLearnMore }) {
  return (
    <section className="ts-hero" aria-labelledby="hero-brand-heading">
      {/* Left Content Column */}
      <div className="ts-hero-content">
        <div className="ts-hero-badge">
          <span className="ts-hero-badge-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
          </span>
          <span>Your Online Safety. Our Priority.</span>
        </div>

        <h1 id="hero-brand-heading" className="ts-hero-title">
          <span className="ts-hero-title-white">TRAP</span>
          <span className="ts-hero-title-lime">SHIELD</span>
        </h1>

        <p className="ts-hero-headline">
          Detect the <span className="ts-hero-title-lime">Trap</span> Before You Fall for It.
        </p>

        <p className="ts-hero-desc">
          Analyze suspicious messages, URLs, and job offers with explainable risk scoring to stay safe online.
        </p>

        <div className="ts-hero-actions">
          <button
            type="button"
            className="ts-hero-btn-primary"
            onClick={onStartScanning}
          >
            <svg className="ts-btn-play-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <polygon points="6,4 20,12 6,20" />
            </svg>
            <span>Start Scanning</span>
            <svg className="ts-btn-arrow-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </button>

          <button
            type="button"
            className="ts-hero-btn-secondary"
            onClick={onLearnMore}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
            <span>Learn More</span>
          </button>
        </div>
      </div>

      {/* Right Futuristic Glowing Shield Illustration */}
      <div className="ts-hero-visual" aria-hidden="true">
        <div className="ts-shield-atmosphere" />
        <div className="ts-shield-floor-glow" />

        {/* Orbital Rings & Futuristic Shield SVG */}
        <svg
          className="ts-hero-shield-svg"
          viewBox="0 0 520 400"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="shieldCoreGlow" cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor="#C6F432" stopOpacity="0.22" />
              <stop offset="60%" stopColor="#C6F432" stopOpacity="0.05" />
              <stop offset="100%" stopColor="#12110F" stopOpacity="0" />
            </radialGradient>

            <linearGradient id="shieldRimGrad" x1="160" y1="45" x2="360" y2="335" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E4FF7A" />
              <stop offset="45%" stopColor="#C6F432" />
              <stop offset="100%" stopColor="#84B314" />
            </linearGradient>

            <linearGradient id="shieldBodyGrad" x1="260" y1="55" x2="260" y2="330" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#26251F" />
              <stop offset="50%" stopColor="#171612" />
              <stop offset="100%" stopColor="#12110F" />
            </linearGradient>

            <linearGradient id="orbitGrad1" x1="40" y1="180" x2="480" y2="230" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#C6F432" stopOpacity="0.05" />
              <stop offset="30%" stopColor="#C6F432" stopOpacity="0.85" />
              <stop offset="65%" stopColor="#E4FF7A" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#C6F432" stopOpacity="0.08" />
            </linearGradient>

            <linearGradient id="orbitGrad2" x1="80" y1="260" x2="450" y2="120" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#C6F432" stopOpacity="0.05" />
              <stop offset="50%" stopColor="#C6F432" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#C6F432" stopOpacity="0.05" />
            </linearGradient>

            <filter id="limeGlowFilter" x="-25%" y="-25%" width="150%" height="150%">
              <feGaussianBlur stdDeviation="7" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Ambient Core */}
          <circle cx="265" cy="195" r="165" fill="url(#shieldCoreGlow)" />

          {/* Back Orbital Arc */}
          <ellipse
            cx="265"
            cy="195"
            rx="215"
            ry="68"
            transform="rotate(-14 265 195)"
            stroke="url(#orbitGrad2)"
            strokeWidth="1.5"
            strokeDasharray="6 6"
          />

          {/* Main Shield Outer Glow Silhouette */}
          <path
            d="M265 52L166 90V182C166 254 208 310 265 338C322 310 364 254 364 182V90L265 52Z"
            fill="url(#shieldBodyGrad)"
            stroke="url(#shieldRimGrad)"
            strokeWidth="7"
            strokeLinejoin="round"
            filter="url(#limeGlowFilter)"
          />

          {/* Inner Metallic Bevel */}
          <path
            d="M265 66L179 99V182C179 246 216 296 265 322C314 296 351 246 351 182V99L265 66Z"
            fill="#141310"
            stroke="#38362F"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />

          {/* Subtle Inner Facet Highlight */}
          <path
            d="M265 66L179 99V182C179 246 216 296 265 322V66Z"
            fill="rgba(255,255,255,0.025)"
          />

          {/* Center Detective / Spy Emblem */}
          {/* Fedora Crown */}
          <path
            d="M227 170L241 128C243 122 250 119 256 121L265 124L274 121C280 119 287 122 289 128L303 170H227Z"
            fill="url(#shieldRimGrad)"
          />
          {/* Fedora Brim */}
          <path
            d="M204 173C236 162 294 162 326 173C315 182 290 187 265 187C240 187 215 182 204 173Z"
            fill="url(#shieldRimGrad)"
          />
          {/* Sunglasses / Mask */}
          <path
            d="M225 204C225 197 231 192 238 194L259 200C263 201 267 201 271 200L292 194C299 192 305 197 305 204C303 226 286 242 265 242C244 242 227 226 225 204Z"
            fill="url(#shieldRimGrad)"
          />

          {/* Front Sweeping Orbital Ring */}
          <path
            d="M72 226C115 268 228 282 342 248C416 226 462 186 456 154"
            stroke="url(#orbitGrad1)"
            strokeWidth="3.2"
            strokeLinecap="round"
            filter="url(#limeGlowFilter)"
          />
          {/* Bright Orbital Node */}
          <circle cx="152" cy="259" r="4.5" fill="#E4FF7A" filter="url(#limeGlowFilter)" />
          <circle cx="395" cy="222" r="3" fill="#C6F432" />
        </svg>

        {/* Floating Threat Card 1: Suspicious Message */}
        <div className="ts-float-card ts-float-msg">
          <svg viewBox="0 0 24 24" fill="currentColor" className="ts-float-icon">
            <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z" />
          </svg>
          <span className="ts-float-alert">!</span>
        </div>

        {/* Floating Threat Card 2: Malicious Link */}
        <div className="ts-float-card ts-float-link">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="ts-float-icon">
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
          </svg>
          <span className="ts-float-alert">!</span>
        </div>

        {/* Floating Threat Card 3: Fake Job Offer */}
        <div className="ts-float-card ts-float-job">
          <svg viewBox="0 0 24 24" fill="currentColor" className="ts-float-icon">
            <path d="M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-2 .89-2 2v11c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-6 0h-4V4h4v2z" />
          </svg>
          <span className="ts-float-alert">!</span>
        </div>
      </div>
    </section>
  );
}
