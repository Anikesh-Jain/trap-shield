import React, { useRef, useState } from 'react';
import './HeroSection.css';

export function HeroSection({ onStartScanning, onLearnMore }) {
  const visualRef = useRef(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, tx: 0, ty: 0 });

  const handlePointerMove = (e) => {
    if (!visualRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = visualRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2; // -1 to 1
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2; // -1 to 1

    setTilt({
      rx: (-ny * 7).toFixed(2),
      ry: (nx * 9).toFixed(2),
      tx: (nx * 8).toFixed(2),
      ty: (ny * 6).toFixed(2),
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, tx: 0, ty: 0 });
  };

  return (
    <section
      className="ts-hero"
      aria-labelledby="hero-brand-heading"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {/* Left Content Column */}
      <div className="ts-hero-content ts-animate-enter ts-delay-1">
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

      {/* Right 3D Futuristic Glowing Shield Illustration */}
      <div
        ref={visualRef}
        className="ts-hero-visual ts-animate-enter ts-delay-2"
        aria-hidden="true"
        style={{
          '--rx': `${tilt.rx}deg`,
          '--ry': `${tilt.ry}deg`,
          '--tx': `${tilt.tx}px`,
          '--ty': `${tilt.ty}px`,
        }}
      >
        {/* Gentle moving ambient light behind the shield */}
        <div className="ts-shield-atmosphere" />
        <div className="ts-shield-floor-glow" />

        {/* Flowing Security Pulse Rings */}
        <div className="ts-security-pulse-ring ts-pulse-ring-1" />
        <div className="ts-security-pulse-ring ts-pulse-ring-2" />

        <div className="ts-shield-3d-stage">
          <svg
            className="ts-hero-shield-svg"
            viewBox="0 0 520 400"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <radialGradient id="shieldCoreGlow" cx="50%" cy="45%" r="55%">
                <stop offset="0%" stopColor="#C6F432" stopOpacity="0.26" />
                <stop offset="60%" stopColor="#C6F432" stopOpacity="0.06" />
                <stop offset="100%" stopColor="#12110F" stopOpacity="0" />
              </radialGradient>

              {/* 3D Extruded Metallic Rim */}
              <linearGradient id="shieldExtrudeGrad" x1="165" y1="60" x2="365" y2="345" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#5D7317" />
                <stop offset="50%" stopColor="#2B2E22" />
                <stop offset="100%" stopColor="#161712" />
              </linearGradient>

              <linearGradient id="shieldRimGrad" x1="160" y1="45" x2="360" y2="335" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#EAFF8F" />
                <stop offset="40%" stopColor="#C6F432" />
                <stop offset="100%" stopColor="#7DA810" />
              </linearGradient>

              {/* Brushed Obsidian Glass Surface */}
              <linearGradient id="shieldBodyGrad" x1="175" y1="55" x2="355" y2="330" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#2E2D26" />
                <stop offset="48%" stopColor="#191814" />
                <stop offset="100%" stopColor="#100F0D" />
              </linearGradient>

              {/* Specular Glass Sheen */}
              <linearGradient id="glassSheenGrad" x1="165" y1="65" x2="305" y2="230" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.16" />
                <stop offset="45%" stopColor="#FFFFFF" stopOpacity="0.03" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
              </linearGradient>

              <linearGradient id="orbitGrad1" x1="40" y1="180" x2="480" y2="230" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#C6F432" stopOpacity="0.05" />
                <stop offset="30%" stopColor="#C6F432" stopOpacity="0.88" />
                <stop offset="65%" stopColor="#E4FF7A" stopOpacity="0.98" />
                <stop offset="100%" stopColor="#C6F432" stopOpacity="0.08" />
              </linearGradient>

              <linearGradient id="orbitGrad2" x1="80" y1="260" x2="450" y2="120" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#C6F432" stopOpacity="0.05" />
                <stop offset="50%" stopColor="#C6F432" stopOpacity="0.38" />
                <stop offset="100%" stopColor="#C6F432" stopOpacity="0.05" />
              </linearGradient>

              <filter id="limeGlowFilter" x="-25%" y="-25%" width="150%" height="150%">
                <feGaussianBlur stdDeviation="6.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Ambient Core */}
            <circle cx="265" cy="195" r="168" fill="url(#shieldCoreGlow)" />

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

            {/* 3D Depth Extrusion Shadow Plate */}
            <path
              d="M273 58L174 96V188C174 260 216 316 273 344C330 316 372 260 372 188V96L273 58Z"
              fill="url(#shieldExtrudeGrad)"
              stroke="#48453B"
              strokeWidth="2"
              strokeLinejoin="round"
            />

            {/* Main Shield Outer Metallic Lime Rim */}
            <path
              d="M265 50L166 88V180C166 252 208 308 265 336C322 308 364 252 364 180V88L265 50Z"
              fill="url(#shieldBodyGrad)"
              stroke="url(#shieldRimGrad)"
              strokeWidth="6.5"
              strokeLinejoin="round"
              filter="url(#limeGlowFilter)"
            />

            {/* Inner Metallic Bevel & Glass Plate */}
            <path
              d="M265 65L179 98V180C179 244 216 294 265 320C314 294 351 244 351 180V98L265 65Z"
              fill="rgba(18, 17, 15, 0.88)"
              stroke="rgba(198, 244, 50, 0.25)"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />

            {/* Specular Glass Reflection Facet */}
            <path
              d="M265 65L179 98V180C179 210 187 238 201 262L332 91L265 65Z"
              fill="url(#glassSheenGrad)"
            />

            {/* Illuminated Circuit / Security Trace Lines */}
            <path
              d="M198 112V178C198 228 226 268 265 292"
              stroke="rgba(198, 244, 50, 0.22)"
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <path
              d="M332 112V178C332 228 304 268 265 292"
              stroke="rgba(198, 244, 50, 0.16)"
              strokeWidth="1.2"
              strokeLinecap="round"
            />

            {/* Center 3D Detective / Spy Emblem */}
            <path
              d="M227 168L241 126C243 120 250 117 256 119L265 122L274 119C280 117 287 120 289 126L303 168H227Z"
              fill="url(#shieldRimGrad)"
            />
            <path
              d="M204 171C236 160 294 160 326 171C315 180 290 185 265 185C240 185 215 180 204 171Z"
              fill="url(#shieldRimGrad)"
            />
            <path
              d="M225 202C225 195 231 190 238 192L259 198C263 199 267 199 271 198L292 192C299 190 305 195 305 202C303 224 286 240 265 240C244 240 227 224 225 202Z"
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
            <circle cx="152" cy="259" r="4.5" fill="#E4FF7A" filter="url(#limeGlowFilter)" />
            <circle cx="395" cy="222" r="3" fill="#C6F432" />
          </svg>
        </div>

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
