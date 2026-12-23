import React, { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { HeroSection } from '../Home/HeroSection.jsx';
import { ScannerCards } from '../Home/ScannerCards.jsx';
import { LowerDashboard } from '../Home/LowerDashboard.jsx';
import { ModeSelector } from '../ModeSelector/ModeSelector.jsx';
import { ScannerInput } from '../ScannerInput/ScannerInput.jsx';
import { ResultDisplay } from '../ResultDisplay/ResultDisplay.jsx';
import { EmptyState } from '../EmptyState/EmptyState.jsx';
import { ErrorState } from '../ErrorState/ErrorState.jsx';
import { api } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { ANALYSIS_TYPES } from '../../detection/types.js';
import './CitizenDashboard.css';

const ScanHistory = lazy(() => import('../ScanHistory/ScanHistory.jsx').then((m) => ({ default: m.ScanHistory })));
const AwarenessHub = lazy(() => import('./AwarenessHub.jsx').then((m) => ({ default: m.AwarenessHub })));
const ScamReportCenter = lazy(() => import('./ScamReportCenter.jsx').then((m) => ({ default: m.ScamReportCenter })));

const CITIZEN_SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'scan', label: 'Scan Center' },
  { id: 'history', label: 'Scan History' },
  { id: 'report', label: 'Report a Scam' },
  { id: 'awareness', label: 'Awareness Hub' },
  { id: 'settings', label: 'Settings & Privacy' },
];

const AWARENESS_TIPS = [
  'Banks and government agencies never demand urgent OTPs or UPI PINs to prevent account suspension.',
  'Legitimate employers never ask candidates to pay a refundable deposit for laptops or onboarding.',
  'Always inspect lookalike domains carefully—attackers hide real brand names inside subdomains like paypal.com.verify.xyz.',
  'Entering your UPI PIN or scanning a QR code always sends money; it is never required to receive a payment.',
];

function CitizenNavIcon({ id }) {
  switch (id) {
    case 'overview':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z" />
        </svg>
      );
    case 'scan':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
      );
    case 'history':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
          <path d="M3 3v5h5" />
          <path d="M12 7v5l3 2" />
        </svg>
      );
    case 'report':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
      );
    case 'awareness':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
          <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
        </svg>
      );
    case 'settings':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
  }
}

export function CitizenDashboard({
  activeSection,
  onSelectSection,
  activeMode,
  onSelectMode,
  onOpenScannerWithMode,
  currentInput,
  currentResult,
  onInputChange,
  onAnalyze,
  onClear,
  isLoading,
  validationError,
  analysisError,
  recentScans,
  isLoadingRecent,
  onInspectSavedScan,
  onOpenAuth,
  onOpenPrivacy,
  theme,
  onToggleTheme,
}) {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [safetySummary, setSafetySummary] = useState(null);
  const [isLoadingSummary, setIsLoadingSummary] = useState(false);
  const [reportDraftCategory, setReportDraftCategory] = useState('PHISHING');
  const [reportDraftContent, setReportDraftContent] = useState('');

  const tipIndex = new Date().getDate() % AWARENESS_TIPS.length;

  const fetchSummary = useCallback(async () => {
    if (!isAuthenticated) {
      setSafetySummary(null);
      return;
    }
    setIsLoadingSummary(true);
    try {
      const res = await api.scan.getSummary();
      setSafetySummary(res?.data || null);
    } catch {
      setSafetySummary(null);
    } finally {
      setIsLoadingSummary(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (activeSection === 'overview' && isAuthenticated) {
      fetchSummary();
    }
  }, [activeSection, isAuthenticated, fetchSummary]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  const handleSelectNav = (id) => {
    if (id === 'history' && !isAuthenticated) {
      onOpenAuth('login');
      return;
    }
    onSelectSection(id);
    setDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="cit-shell">
      {drawerOpen && (
        <div
          className="cit-drawer-backdrop"
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Stable Citizen Sidebar */}
      <aside className={`cit-sidebar ${drawerOpen ? 'is-open' : ''}`} aria-label="Citizen Dashboard Sections">
        <div className="cit-sidebar-head">
          <div>
            <span className="cit-badge">CITIZEN PORTAL</span>
            <h2 className="cit-sidebar-title">Safety Center</h2>
          </div>
          <button
            type="button"
            className="cit-drawer-close"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close navigation drawer"
          >
            ✕
          </button>
        </div>

        <nav className="cit-sidebar-nav">
          {CITIZEN_SECTIONS.map((sec) => (
            <button
              key={sec.id}
              type="button"
              className={`cit-nav-item ${activeSection === sec.id ? 'is-active' : ''}`}
              aria-current={activeSection === sec.id ? 'page' : undefined}
              onClick={() => handleSelectNav(sec.id)}
            >
              <span className="cit-nav-icon"><CitizenNavIcon id={sec.id} /></span>
              <span>{sec.label}</span>
            </button>
          ))}
        </nav>

        <div className="cit-sidebar-tip">
          <span className="cit-tip-label">Daily Safety Tip</span>
          <p className="cit-tip-text">{AWARENESS_TIPS[tipIndex]}</p>
        </div>
      </aside>

      {/* Main Content */}
      <div className="cit-main">
        {/* Mobile Drawer Trigger */}
        <div className="cit-mobile-bar">
          <button
            type="button"
            className="cit-drawer-toggle"
            onClick={() => setDrawerOpen(true)}
            aria-expanded={drawerOpen}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
            <span>{CITIZEN_SECTIONS.find((s) => s.id === activeSection)?.label || 'Menu'}</span>
          </button>
        </div>

        {/* SECTION 1: OVERVIEW */}
        {activeSection === 'overview' && (
          <div className="cit-overview-stack">
            <HeroSection
              onStartScanning={() => handleSelectNav('scan')}
              onLearnMore={() => handleSelectNav('awareness')}
            />

            <ScannerCards onSelectScanner={onOpenScannerWithMode} />

            {/* Personal Safety Summary & Shortcuts */}
            <section className="cit-summary-grid" aria-label="Personal Safety Summary">
              <div className="cit-panel">
                <div className="cit-panel-head">
                  <div>
                    <h2 className="cit-panel-title">Personal Safety Summary</h2>
                    <p className="cit-panel-sub">
                      {isAuthenticated
                        ? 'Your real-time protection metrics across saved scans and reports'
                        : 'Sign in to track your personal scan history, weekly trends, and submitted reports'}
                    </p>
                  </div>
                  {!isAuthenticated && (
                    <button type="button" className="cit-btn-primary-sm" onClick={() => onOpenAuth('login')}>
                      Sign In
                    </button>
                  )}
                </div>

                {isAuthenticated ? (
                  isLoadingSummary && !safetySummary ? (
                    <div className="cit-empty-card">Loading your safety statistics…</div>
                  ) : safetySummary ? (
                    <>
                      <div className="cit-kpi-row">
                        <div className="cit-kpi">
                          <span className="cit-kpi-label">Total Scans</span>
                          <span className="cit-kpi-val kpi-accent">{safetySummary.totalScans}</span>
                        </div>
                        <div className="cit-kpi">
                          <span className="cit-kpi-label">Suspicious</span>
                          <span className="cit-kpi-val kpi-high">{safetySummary.suspiciousScans}</span>
                        </div>
                        <div className="cit-kpi">
                          <span className="cit-kpi-label">High Risk</span>
                          <span className="cit-kpi-val kpi-critical">{safetySummary.highRiskScans}</span>
                        </div>
                        <div className="cit-kpi">
                          <span className="cit-kpi-label">Reports Sent</span>
                          <span className="cit-kpi-val kpi-safe">{safetySummary.reportsSubmitted}</span>
                        </div>
                      </div>

                      {safetySummary.totalScans === 0 ? (
                        <div className="cit-empty-inline">
                          Run your first scan in the Scan Center to populate your 7-day activity chart and scanner breakdown.
                        </div>
                      ) : (
                        <div className="cit-charts-row">
                          <div className="cit-chart-box">
                            <span className="cit-chart-label">7-Day Activity ({safetySummary.monthlyScanCount} in 30d)</span>
                            <div className="cit-bars">
                              {(() => {
                                const maxV = Math.max(1, ...(safetySummary.weeklyActivity || []).map((d) => d.count));
                                return (safetySummary.weeklyActivity || []).map((d) => (
                                  <div key={d.date} className="cit-bar-col" title={`${d.date}: ${d.count} scans`}>
                                    <div className="cit-bar-track">
                                      <div
                                        className="cit-bar-fill"
                                        style={{ height: `${Math.max(8, Math.round((d.count / maxV) * 100))}%` }}
                                      />
                                    </div>
                                    <span className="cit-bar-day">{d.date.slice(8)}</span>
                                  </div>
                                ));
                              })()}
                            </div>
                          </div>

                          <div className="cit-chart-box">
                            <span className="cit-chart-label">Scanner Breakdown</span>
                            <div className="cit-breakdown-list">
                              <div className="cit-bd-row">
                                <span>Messages</span>
                                <strong>{safetySummary.scannerBreakdown?.MESSAGE || 0}</strong>
                              </div>
                              <div className="cit-bd-row">
                                <span>URLs</span>
                                <strong>{safetySummary.scannerBreakdown?.URL || 0}</strong>
                              </div>
                              <div className="cit-bd-row">
                                <span>Job Offers</span>
                                <strong>{safetySummary.scannerBreakdown?.JOB_OFFER || 0}</strong>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="cit-empty-card">Safety statistics temporarily unavailable.</div>
                  )
                ) : (
                  <div className="cit-kpi-row">
                    <div className="cit-kpi">
                      <span className="cit-kpi-label">Session Scans</span>
                      <span className="cit-kpi-val kpi-accent">{recentScans.length}</span>
                    </div>
                    <div className="cit-kpi">
                      <span className="cit-kpi-label">Data Storage</span>
                      <span className="cit-kpi-val kpi-safe">0 KB</span>
                    </div>
                    <div className="cit-kpi">
                      <span className="cit-kpi-label">Privacy Mode</span>
                      <span className="cit-kpi-val">Offline</span>
                    </div>
                    <div className="cit-kpi">
                      <span className="cit-kpi-label">Reports</span>
                      <span className="cit-kpi-val">Sign In</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Quick Shortcuts Card */}
              <div className="cit-panel cit-shortcuts-panel">
                <h2 className="cit-panel-title">Quick Protection Shortcuts</h2>
                <div className="cit-shortcut-list">
                  <button type="button" className="cit-shortcut-btn" onClick={() => handleSelectNav('awareness')}>
                    <div>
                      <strong>Safe Action Guide &amp; Awareness Hub</strong>
                      <span>Learn phishing, UPI, and job scam red flags</span>
                    </div>
                    <span aria-hidden="true">→</span>
                  </button>
                  <button type="button" className="cit-shortcut-btn" onClick={() => handleSelectNav('report')}>
                    <div>
                      <strong>Report a Scam</strong>
                      <span>Submit suspicious messages or URLs for review</span>
                    </div>
                    <span aria-hidden="true">→</span>
                  </button>
                  <button type="button" className="cit-shortcut-btn" onClick={() => handleSelectNav('history')}>
                    <div>
                      <strong>Personal Scan Archive</strong>
                      <span>Review 90-day saved reports and evidence</span>
                    </div>
                    <span aria-hidden="true">→</span>
                  </button>
                </div>
              </div>
            </section>

            <LowerDashboard
              recentScans={recentScans}
              isLoadingScans={isLoadingRecent}
              isAuthenticated={isAuthenticated}
              onViewAll={() => {
                if (isAuthenticated) handleSelectNav('history');
                else onOpenAuth('login');
              }}
              onOpenScan={onInspectSavedScan}
              onStartScanning={() => handleSelectNav('scan')}
              onOpenAuth={onOpenAuth}
            />
          </div>
        )}

        {/* SECTION 2: SCAN CENTER */}
        {activeSection === 'scan' && (
          <div className="ts-scanner-workspace">
            <section className="scanner-page-header">
              <div>
                <h1 className="scanner-page-title">
                  Scan <span className="ts-text-lime">Center</span>
                </h1>
                <p className="scanner-page-lead">
                  Inspect suspicious messages, URLs, and recruitment offers with deterministic offline heuristics.
                </p>
              </div>
              <div className="retention-pill-indicator">
                {isAuthenticated ? (
                  <span className="pill-authenticated">● Active Examiner Session • 90-Day Archive</span>
                ) : (
                  <span className="pill-guest">🔒 Guest Mode • Zero Data Retention</span>
                )}
              </div>
            </section>

            <ModeSelector activeMode={activeMode} onSelectMode={onSelectMode} />

            <ScannerInput
              mode={activeMode}
              value={currentInput}
              onChange={onInputChange}
              onAnalyze={onAnalyze}
              onClear={onClear}
              isLoading={isLoading}
              validationError={validationError}
            />

            {analysisError && <ErrorState error={analysisError} onReset={onClear} />}

            {currentResult ? (
              <div className="result-wrapper-with-badge">
                <div className="cit-result-top-bar">
                  {currentResult.savedScanId ? (
                    <div className="scan-saved-badge">
                      <span>✓ Preserved in your personal scan archive (90-day auto-purge configured)</span>
                    </div>
                  ) : !isAuthenticated ? (
                    <div className="scan-guest-badge">
                      <span>🔒 Guest scan analyzed offline • Zero content persisted to database</span>
                    </div>
                  ) : null}

                  <button
                    type="button"
                    className="cit-btn-outline"
                    onClick={() => {
                      const catMap = {
                        [ANALYSIS_TYPES.MESSAGE]: 'PHISHING',
                        [ANALYSIS_TYPES.URL]: 'PHISHING',
                        [ANALYSIS_TYPES.JOB_OFFER]: 'FAKE_JOB',
                      };
                      setReportDraftCategory(catMap[activeMode] || 'OTHER');
                      setReportDraftContent(currentInput);
                      handleSelectNav('report');
                    }}
                  >
                    Report This Scam →
                  </button>
                </div>

                <ResultDisplay result={currentResult} />
              </div>
            ) : (
              <EmptyState mode={activeMode} />
            )}
          </div>
        )}

        {/* SECTION 3: SCAN HISTORY */}
        {activeSection === 'history' && (
          <Suspense fallback={<div className="ts-view-loading">Loading scan archive…</div>}>
            <ScanHistory
              onOpenScan={onInspectSavedScan}
              onNewScan={() => handleSelectNav('scan')}
            />
          </Suspense>
        )}

        {/* SECTION 4: REPORT A SCAM */}
        {activeSection === 'report' && (
          <Suspense fallback={<div className="ts-view-loading">Loading report center…</div>}>
            <ScamReportCenter
              initialCategory={reportDraftCategory}
              initialContent={reportDraftContent}
              onOpenAuth={onOpenAuth}
            />
          </Suspense>
        )}

        {/* SECTION 5: AWARENESS HUB */}
        {activeSection === 'awareness' && (
          <Suspense fallback={<div className="ts-view-loading">Loading awareness hub…</div>}>
            <AwarenessHub
              onOpenScanner={onOpenScannerWithMode}
              onReportScam={(cat) => {
                setReportDraftCategory(cat);
                handleSelectNav('report');
              }}
            />
          </Suspense>
        )}

        {/* SECTION 6: SETTINGS & PRIVACY */}
        {activeSection === 'settings' && (
          <div className="cit-section-stack">
            <div className="cit-two-col">
              <div className="cit-panel">
                <h2 className="cit-panel-title">Appearance &amp; Theme</h2>
                <p className="cit-panel-sub">Choose your preferred workspace contrast mode. Saved automatically.</p>
                <div className="cit-theme-options">
                  <button
                    type="button"
                    className={`cit-theme-card ${theme === 'dark' ? 'is-selected' : ''}`}
                    onClick={() => onToggleTheme('dark')}
                  >
                    <strong>Dark Mode</strong>
                    <span>Obsidian #12110F &amp; Electric Lime #C6F432</span>
                  </button>
                  <button
                    type="button"
                    className={`cit-theme-card ${theme === 'light' ? 'is-selected' : ''}`}
                    onClick={() => onToggleTheme('light')}
                  >
                    <strong>Light Mode</strong>
                    <span>Warm Ivory #F5F5EF &amp; High-Contrast Olive #789600</span>
                  </button>
                </div>
              </div>

              <div className="cit-panel">
                <h2 className="cit-panel-title">Account &amp; Privacy Guarantees</h2>
                {isAuthenticated ? (
                  <div className="cit-account-summary">
                    <p><strong>Signed in as:</strong> {user?.email}</p>
                    <p><strong>Role:</strong> {isAdmin ? 'Platform Administrator' : 'Citizen Examiner'}</p>
                    <p><strong>Scan Retention:</strong> 90-day automatic MongoDB TTL purge</p>
                    <div className="cit-settings-actions">
                      <button type="button" className="cit-btn-outline" onClick={onOpenPrivacy}>
                        View Full Privacy Policy
                      </button>
                      <button type="button" className="cit-btn-danger" onClick={logout}>
                        Sign Out
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="cit-account-summary">
                    <p><strong>Current Mode:</strong> Guest Examiner (Zero Data Retention)</p>
                    <p>Your submitted messages, URLs, and job offers are analyzed offline and never stored.</p>
                    <div className="cit-settings-actions">
                      <button type="button" className="cit-btn-primary-sm" onClick={() => onOpenAuth('login')}>
                        Sign In
                      </button>
                      <button type="button" className="cit-btn-outline" onClick={onOpenPrivacy}>
                        View Full Privacy Policy
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
