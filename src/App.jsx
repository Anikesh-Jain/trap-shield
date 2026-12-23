import React, { useState, useEffect, useCallback } from 'react';
import { Header, TrapShieldLogo } from './components/Header/Header.jsx';
import { HeroSection } from './components/Home/HeroSection.jsx';
import { ScannerCards } from './components/Home/ScannerCards.jsx';
import { LowerDashboard } from './components/Home/LowerDashboard.jsx';
import { ModeSelector } from './components/ModeSelector/ModeSelector.jsx';
import { ScannerInput } from './components/ScannerInput/ScannerInput.jsx';
import { ResultDisplay } from './components/ResultDisplay/ResultDisplay.jsx';
import { EmptyState } from './components/EmptyState/EmptyState.jsx';
import { ErrorState } from './components/ErrorState/ErrorState.jsx';
import { AuthModal } from './components/AuthModal/AuthModal.jsx';
import { AccountModal } from './components/AccountModal/AccountModal.jsx';
import { ScanHistory } from './components/ScanHistory/ScanHistory.jsx';
import { AdminDashboard } from './components/AdminDashboard/AdminDashboard.jsx';
import { PrivacyModal } from './components/PrivacyModal/PrivacyModal.jsx';
import { useAuth } from './context/AuthContext.jsx';
import { api } from './api/client.js';
import { analyze, ANALYSIS_TYPES } from './detection/index.js';
import './App.css';

export default function App() {
  const { isAuthenticated, isAdmin } = useAuth();

  // Navigation & View State: 'home' | 'scan' | 'history' | 'admin'
  const [currentView, setCurrentView] = useState('home');

  // Scanner State
  const [activeMode, setActiveMode] = useState(ANALYSIS_TYPES.MESSAGE);
  const [inputMap, setInputMap] = useState({
    [ANALYSIS_TYPES.MESSAGE]: '',
    [ANALYSIS_TYPES.URL]: '',
    [ANALYSIS_TYPES.JOB_OFFER]: '',
  });
  const [resultMap, setResultMap] = useState({
    [ANALYSIS_TYPES.MESSAGE]: null,
    [ANALYSIS_TYPES.URL]: null,
    [ANALYSIS_TYPES.JOB_OFFER]: null,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [validationError, setValidationError] = useState('');
  const [analysisError, setAnalysisError] = useState(null);

  // Recent Scans (real user data from API when authenticated, or real current-session scans for guests)
  const [recentScans, setRecentScans] = useState([]);
  const [isLoadingRecent, setIsLoadingRecent] = useState(false);

  // Modals State
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login');
  const [accountModalOpen, setAccountModalOpen] = useState(false);
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);

  const fetchRecentScans = useCallback(async () => {
    if (!isAuthenticated) {
      return;
    }
    setIsLoadingRecent(true);
    try {
      const res = await api.scan.getHistory({ page: 1, limit: 3 });
      setRecentScans(res?.data?.scans || []);
    } catch {
      // Keep existing state if request fails
    } finally {
      setIsLoadingRecent(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchRecentScans();
    } else {
      setRecentScans([]);
    }
  }, [isAuthenticated, fetchRecentScans]);

  const currentInput = inputMap[activeMode] || '';
  const currentResult = resultMap[activeMode];

  const handleSelectMode = (newMode) => {
    setActiveMode(newMode);
    setValidationError('');
    setAnalysisError(null);
  };

  const handleOpenScannerWithMode = (mode) => {
    setActiveMode(mode);
    setValidationError('');
    setAnalysisError(null);
    setCurrentView('scan');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInputChange = (text) => {
    setInputMap((prev) => ({
      ...prev,
      [activeMode]: text,
    }));
    if (validationError) {
      setValidationError('');
    }
  };

  const handleClear = () => {
    setInputMap((prev) => ({
      ...prev,
      [activeMode]: '',
    }));
    setResultMap((prev) => ({
      ...prev,
      [activeMode]: null,
    }));
    setValidationError('');
    setAnalysisError(null);
  };

  const handleOpenAuth = (mode = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  };

  const handleInspectSavedScan = (scan) => {
    if (!scan) return;
    const mode = scan.analysisType;
    setActiveMode(mode);
    setInputMap((prev) => ({
      ...prev,
      [mode]: scan.submittedContent || '',
    }));
    setResultMap((prev) => ({
      ...prev,
      [mode]: scan,
    }));
    setCurrentView('scan');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAnalyze = async () => {
    const trimmed = currentInput.trim();

    if (!trimmed) {
      switch (activeMode) {
        case ANALYSIS_TYPES.MESSAGE:
          setValidationError('Please paste or type suspicious message text before analyzing.');
          break;
        case ANALYSIS_TYPES.URL:
          setValidationError('Please enter a target URL or domain for structural analysis.');
          break;
        case ANALYSIS_TYPES.JOB_OFFER:
          setValidationError('Please paste the job offer, email pitch, or recruitment notice to analyze.');
          break;
        default:
          setValidationError('Input cannot be empty.');
      }
      return;
    }

    if (activeMode === ANALYSIS_TYPES.URL) {
      if (trimmed.includes(' ') && !trimmed.includes('http')) {
        setValidationError('URLs should not contain spaces. Please enter a valid URL or host.');
        return;
      }
    }

    setValidationError('');
    setAnalysisError(null);
    setIsLoading(true);

    try {
      let detectionResult;
      try {
        const res = await api.scan.execute({
          type: activeMode,
          input: trimmed,
        });
        detectionResult = res.data;
      } catch (backendErr) {
        console.warn('Backend scan unreachable. Executing client-side fallback detection:', backendErr.message);
        detectionResult = analyze({
          type: activeMode,
          input: trimmed,
        });
      }

      setResultMap((prev) => ({
        ...prev,
        [activeMode]: detectionResult,
      }));

      if (isAuthenticated) {
        fetchRecentScans();
      } else {
        // Real in-memory session scan entry for unauthenticated guest
        setRecentScans((prev) => [
          {
            ...detectionResult,
            submittedContent: trimmed,
            createdAt: detectionResult.timestamp || new Date().toISOString(),
          },
          ...prev,
        ].slice(0, 3));
      }
    } catch (err) {
      setAnalysisError(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app-shell">
      <Header
        currentView={currentView}
        onNavigate={(view) => {
          setCurrentView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenAuth={handleOpenAuth}
        onOpenAccount={() => setAccountModalOpen(true)}
        onOpenPrivacy={() => setPrivacyModalOpen(true)}
      />

      <main className="main-content">
        <div className="content-container">
          {/* VIEW 1: Home Dashboard (Reference Layout) */}
          {currentView === 'home' && (
            <div className="ts-home-stack">
              <HeroSection
                onStartScanning={() => {
                  setCurrentView('scan');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onLearnMore={() => setPrivacyModalOpen(true)}
              />

              <ScannerCards onSelectScanner={handleOpenScannerWithMode} />

              <LowerDashboard
                recentScans={recentScans}
                isLoadingScans={isLoadingRecent}
                isAuthenticated={isAuthenticated}
                onViewAll={() => {
                  if (isAuthenticated) {
                    setCurrentView('history');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  } else {
                    handleOpenAuth('login');
                  }
                }}
                onOpenScan={handleInspectSavedScan}
                onStartScanning={() => {
                  setCurrentView('scan');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onOpenAuth={handleOpenAuth}
              />
            </div>
          )}

          {/* VIEW 2: Interactive Scanner */}
          {currentView === 'scan' && (
            <div className="ts-scanner-workspace">
              <section className="scanner-page-header">
                <div>
                  <h1 className="scanner-page-title">
                    Threat <span className="ts-text-lime">Scanner</span>
                  </h1>
                  <p className="scanner-page-lead">
                    Inspect suspicious messages, URLs, and recruitment offers with deterministic offline heuristics.
                  </p>
                </div>
                <div className="retention-pill-indicator">
                  {isAuthenticated ? (
                    <span className="pill-authenticated">
                      ● Active Examiner Session • 90-Day Archive
                    </span>
                  ) : (
                    <span className="pill-guest">
                      🔒 Guest Mode • Zero Data Retention
                    </span>
                  )}
                </div>
              </section>

              <ModeSelector
                activeMode={activeMode}
                onSelectMode={handleSelectMode}
              />

              <ScannerInput
                mode={activeMode}
                value={currentInput}
                onChange={handleInputChange}
                onAnalyze={handleAnalyze}
                onClear={handleClear}
                isLoading={isLoading}
                validationError={validationError}
              />

              {analysisError && (
                <ErrorState
                  error={analysisError}
                  onReset={handleClear}
                />
              )}

              {currentResult ? (
                <div className="result-wrapper-with-badge">
                  {currentResult.savedScanId ? (
                    <div className="scan-saved-badge">
                      <span>✓ Preserved in your personal scan archive (90-day auto-purge configured)</span>
                    </div>
                  ) : !isAuthenticated ? (
                    <div className="scan-guest-badge">
                      <span>🔒 Guest scan analyzed offline • Zero content persisted to database</span>
                    </div>
                  ) : null}
                  <ResultDisplay result={currentResult} />
                </div>
              ) : (
                <EmptyState mode={activeMode} />
              )}
            </div>
          )}

          {/* VIEW 3: Scan History (Registered Users) */}
          {currentView === 'history' && (
            <ScanHistory
              onOpenScan={handleInspectSavedScan}
              onNewScan={() => {
                setCurrentView('scan');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {/* VIEW 4: Admin Dashboard (Authorized Only) */}
          {currentView === 'admin' && (
            isAdmin ? (
              <AdminDashboard
                onClose={() => setCurrentView('home')}
                onOpenScanReport={handleInspectSavedScan}
              />
            ) : (
              <div className="admin-access-denied-card">
                <span className="denied-icon">🛑</span>
                <h2>Administrator Access Required</h2>
                <p>You do not possess the required credentials to access the administrative console.</p>
                <button className="scan-history-btn-primary" onClick={() => setCurrentView('home')}>
                  Return to Home
                </button>
              </div>
            )
          )}
        </div>
      </main>

      <footer className="app-footer">
        <div className="footer-inner">
          <div className="footer-left">
            <TrapShieldLogo className="footer-logo-svg" />
            <span className="footer-brand">
              Stay Alert. Stay Safe. With <strong className="footer-brand-lime">TRAPSHIELD.</strong>
            </span>
          </div>

          <div className="footer-wave" aria-hidden="true">
            <svg viewBox="0 0 420 26" fill="none" preserveAspectRatio="none">
              <defs>
                <linearGradient id="footerWaveGrad" x1="0" y1="0" x2="420" y2="0" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#C6F432" stopOpacity="0" />
                  <stop offset="25%" stopColor="#C6F432" stopOpacity="0.45" />
                  <stop offset="65%" stopColor="#C6F432" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#C6F432" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0 13 C 90 4, 150 22, 220 13 C 290 4, 340 20, 420 13"
                stroke="url(#footerWaveGrad)"
                strokeWidth="1.5"
                fill="none"
              />
            </svg>
          </div>

          <div className="footer-right">
            <span className="footer-tagline">A Safer Internet. Together.</span>
            <button type="button" className="footer-privacy-btn" onClick={() => setPrivacyModalOpen(true)}>
              Privacy Policy
            </button>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialMode={authModalMode}
      />

      <AccountModal
        isOpen={accountModalOpen}
        onClose={() => setAccountModalOpen(false)}
        onOpenAdmin={() => setCurrentView('admin')}
      />

      <PrivacyModal
        isOpen={privacyModalOpen}
        onClose={() => setPrivacyModalOpen(false)}
      />
    </div>
  );
}
