import React from 'react';
import { ANALYSIS_TYPES, RISK_LEVELS } from '../../detection/types.js';
import './LowerDashboard.css';

const FEATURES = [
  {
    label: 'Explainable Risk Score',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2L4 5v6.09c0 5.05 3.41 9.76 8 10.91 4.59-1.15 8-5.86 8-10.91V5l-8-3zm-1.06 13.54L7.4 12l1.41-1.41 2.12 2.12 4.24-4.24 1.41 1.41-5.64 5.66z" />
      </svg>
    ),
  },
  {
    label: 'Evidence Highlighting',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="7" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
    ),
  },
  {
    label: 'Actionable Recommendations',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
      </svg>
    ),
  },
  {
    label: 'Secure Authentication',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z" />
      </svg>
    ),
  },
  {
    label: 'Scan History',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
        <path d="M3 3v5h5" />
        <path d="M12 7v5l3 2" />
      </svg>
    ),
  },
  {
    label: 'Admin Dashboard',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.488.488 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z" />
      </svg>
    ),
  },
];

function formatRelativeTime(dateInput) {
  if (!dateInput) return 'Just now';
  const diffMs = Date.now() - new Date(dateInput).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateInput).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

function getScanTypeIcon(type) {
  switch (type) {
    case ANALYSIS_TYPES.URL:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
        </svg>
      );
    case ANALYSIS_TYPES.JOB_OFFER:
      return (
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-2 .89-2 2v11c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-6 0h-4V4h4v2z" />
        </svg>
      );
    case ANALYSIS_TYPES.MESSAGE:
    default:
      return (
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z" />
        </svg>
      );
  }
}

function getScanBadgeMeta(level) {
  switch (level) {
    case RISK_LEVELS.CRITICAL:
      return { label: 'Critical', cls: 'badge-critical' };
    case RISK_LEVELS.HIGH:
      return { label: 'High', cls: 'badge-high' };
    case RISK_LEVELS.ELEVATED:
    case 'MEDIUM':
      return { label: 'Elevated', cls: 'badge-elevated' };
    default:
      return { label: 'Safe', cls: 'badge-safe' };
  }
}

function getScanLabel(scan) {
  const raw = scan.submittedContent?.trim();
  if (raw) {
    return raw.length > 34 ? `${raw.slice(0, 34)}…` : raw;
  }
  switch (scan.analysisType) {
    case ANALYSIS_TYPES.URL:
      return 'URL Inspection';
    case ANALYSIS_TYPES.JOB_OFFER:
      return 'Job Offer Scan';
    default:
      return 'Message Scan';
  }
}

export const LowerDashboard = React.memo(function LowerDashboard({
  recentScans,
  isLoadingScans,
  isAuthenticated,
  onViewAll,
  onOpenScan,
  onStartScanning,
  onOpenAuth,
}) {
  return (
    <section className="ts-lower-grid" aria-label="Platform Overview and Recent Scans">
      {/* Left Panel: Why Choose TRAPSHIELD? */}
      <div className="ts-panel-card ts-animate-enter ts-delay-6">
        <h2 className="ts-panel-title">
          Why Choose <span className="ts-text-lime">TRAPSHIELD?</span>
        </h2>

        <div className="ts-features-grid">
          {FEATURES.map((feat) => (
            <div key={feat.label} className="ts-feature-tile">
              <span className="ts-feature-icon" aria-hidden="true">
                {feat.icon}
              </span>
              <span className="ts-feature-label">{feat.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right Panel: Recent Scans */}
      <div className="ts-panel-card ts-recent-panel ts-animate-enter ts-delay-7">
        <div className="ts-recent-header">
          <h2 className="ts-recent-title">
            <span className="ts-recent-title-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                <path d="M3 3v5h5" />
                <path d="M12 7v5l3 2" />
              </svg>
            </span>
            <span>Recent Scans</span>
          </h2>

          <button
            type="button"
            className="ts-view-all-btn"
            onClick={onViewAll}
          >
            <span>View All</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>

        <div className="ts-recent-body">
          {isLoadingScans ? (
            <div className="ts-recent-empty">
              <span className="ts-recent-spinner" aria-hidden="true" />
              <span>Loading your recent scans…</span>
            </div>
          ) : recentScans && recentScans.length > 0 ? (
            <ul className="ts-recent-list">
              {recentScans.slice(0, 3).map((scan, idx) => {
                const badge = getScanBadgeMeta(scan.riskClassification?.level);
                return (
                  <li key={scan.id || scan.timestamp || idx} className="ts-recent-row-item">
                    <button
                      type="button"
                      className="ts-recent-row-btn"
                      onClick={() => onOpenScan(scan)}
                    >
                      <span className="ts-recent-type-icon" aria-hidden="true">
                        {getScanTypeIcon(scan.analysisType)}
                      </span>
                      <span className="ts-recent-name">{getScanLabel(scan)}</span>
                      <span className={`ts-recent-badge ${badge.cls}`}>
                        {badge.label}
                      </span>
                      <span className="ts-recent-time">
                        {formatRelativeTime(scan.createdAt || scan.timestamp)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="ts-recent-empty">
              <p className="ts-recent-empty-text">
                {isAuthenticated
                  ? 'No saved scans in your archive yet. Run a scan to see your recent threat reports here.'
                  : 'Sign in to view your saved scan history, or start a zero-retention guest scan now.'}
              </p>
              <div className="ts-recent-empty-actions">
                <button type="button" className="ts-recent-cta" onClick={onStartScanning}>
                  Run a Scan
                </button>
                {!isAuthenticated && (
                  <button type="button" className="ts-recent-cta-secondary" onClick={() => onOpenAuth('login')}>
                    Sign In
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
});
