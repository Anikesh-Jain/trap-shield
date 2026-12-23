import React, { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import { Header, TrapShieldLogo } from './components/Header/Header.jsx';
import { CitizenDashboard } from './components/CitizenDashboard/CitizenDashboard.jsx';
import { useAuth } from './context/AuthContext.jsx';
import { api } from './api/client.js';
import { analyze, ANALYSIS_TYPES } from './detection/index.js';
import './App.css';

const AuthModal = lazy(() => import('./components/AuthModal/AuthModal.jsx').then((m) => ({ default: m.AuthModal })));
const AccountModal = lazy(() => import('./components/AccountModal/AccountModal.jsx').then((m) => ({ default: m.AccountModal })));
const PrivacyModal = lazy(() => import('./components/PrivacyModal/PrivacyModal.jsx').then((m) => ({ default: m.PrivacyModal })));
const AdminDashboard = lazy(() => import('./components/AdminDashboard/AdminDashboard.jsx').then((m) => ({ default: m.AdminDashboard })));
const HowItWorksPage = lazy(() => import('./components/GlobalPages/GlobalPages.jsx').then((m) => ({ default: m.HowItWorksPage })));
const ResourcesPage = lazy(() => import('./components/GlobalPages/GlobalPages.jsx').then((m) => ({ default: m.ResourcesPage })));

export default function App() {
  const { isAuthenticated, isAdmin } = useAuth();

  // Theme State (Dark default, persisted in localStorage)
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('trapshield_theme');
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('trapshield_theme', theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  // Navigation & View State: 'home' | 'scan' | 'history' | 'admin'
  const [currentView, setCurrentView] = useState('home');
  // Citizen Dashboard internal section ('overview' | 'scan' | 'history' | 'report' | 'awareness' | 'settings')
  const [citizenSection, setCitizenSection] = useState('overview');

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
    setCitizenSection('scan');
    setCurrentView('home');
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
    setCitizenSection('scan');
    setCurrentView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAnalyze = async () => {
    if (isLoading) return;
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

    if (trimmed.length > 50000) {
      setValidationError('Input exceeds the maximum allowed length of 50,000 characters.');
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
      } catch {
        // Fallback: execute offline client-side detection if backend is unreachable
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
          if (view === 'home') setCitizenSection('overview');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenAuth={handleOpenAuth}
        onOpenAccount={() => setAccountModalOpen(true)}
        onOpenPrivacy={() => setPrivacyModalOpen(true)}
        theme={theme}
        onToggleTheme={setTheme}
      />

      <main className="main-content">
        <div className="content-container">
          {/* CITIZEN DASHBOARD (Overview, Scan Center, History, Report, Awareness, Settings) */}
          {currentView === 'home' && (
            <CitizenDashboard
              activeSection={citizenSection}
              onSelectSection={(sec) => {
                setCitizenSection(sec);
                setCurrentView('home');
              }}
              activeMode={activeMode}
              onSelectMode={handleSelectMode}
              onOpenScannerWithMode={handleOpenScannerWithMode}
              currentInput={currentInput}
              currentResult={currentResult}
              onInputChange={handleInputChange}
              onAnalyze={handleAnalyze}
              onClear={handleClear}
              isLoading={isLoading}
              validationError={validationError}
              analysisError={analysisError}
              recentScans={recentScans}
              isLoadingRecent={isLoadingRecent}
              onInspectSavedScan={handleInspectSavedScan}
              onOpenAuth={handleOpenAuth}
              onOpenPrivacy={() => setPrivacyModalOpen(true)}
              theme={theme}
              onToggleTheme={setTheme}
            />
          )}

          {/* GLOBAL PAGE: HOW IT WORKS */}
          {currentView === 'how-it-works' && (
            <Suspense fallback={<div className="ts-view-loading">Loading…</div>}>
              <HowItWorksPage
                onStartScan={() => {
                  setCitizenSection('scan');
                  setCurrentView('home');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onOpenResources={() => {
                  setCurrentView('resources');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            </Suspense>
          )}

          {/* GLOBAL PAGE: RESOURCES */}
          {currentView === 'resources' && (
            <Suspense fallback={<div className="ts-view-loading">Loading…</div>}>
              <ResourcesPage
                onOpenAwareness={() => {
                  setCitizenSection('awareness');
                  setCurrentView('home');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onOpenReport={() => {
                  setCitizenSection('report');
                  setCurrentView('home');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onOpenPrivacy={() => setPrivacyModalOpen(true)}
              />
            </Suspense>
          )}

          {/* ADMIN OPERATIONS PORTAL (Authorized Only) */}
          {currentView === 'admin' && (
            isAdmin ? (
              <Suspense fallback={<div className="ts-view-loading">Loading console…</div>}>
                <AdminDashboard
                  onClose={() => {
                    setCitizenSection('scan');
                    setCurrentView('home');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onReturnHome={() => {
                    setCitizenSection('overview');
                    setCurrentView('home');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  onOpenScanReport={handleInspectSavedScan}
                />
              </Suspense>
            ) : (
              <div className="admin-access-denied-card">
                <span className="denied-icon">🛑</span>
                <h2>Administrator Access Required</h2>
                <p>You do not possess the required credentials to access the administrative console.</p>
                <button className="scan-history-btn-primary" onClick={() => { setCitizenSection('overview'); setCurrentView('home'); }}>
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

          <div className="footer-signal-track" aria-hidden="true">
            <span className="footer-signal-node" />
            <span className="footer-signal-line">
              <span className="footer-signal-pulse" />
            </span>
            <span className="footer-signal-node" />
          </div>

          <div className="footer-right">
            <span className="footer-tagline">A Safer Internet. Together.</span>
            <button type="button" className="footer-privacy-btn" onClick={() => setPrivacyModalOpen(true)}>
              Privacy Policy
            </button>
          </div>
        </div>
      </footer>

      {/* Lazy-Loaded Modals */}
      <Suspense fallback={null}>
        {authModalOpen && (
          <AuthModal
            isOpen={authModalOpen}
            onClose={() => setAuthModalOpen(false)}
            initialMode={authModalMode}
          />
        )}

        {accountModalOpen && (
          <AccountModal
            isOpen={accountModalOpen}
            onClose={() => setAccountModalOpen(false)}
            onOpenAdmin={() => setCurrentView('admin')}
          />
        )}

        {privacyModalOpen && (
          <PrivacyModal
            isOpen={privacyModalOpen}
            onClose={() => setPrivacyModalOpen(false)}
          />
        )}
      </Suspense>
    </div>
  );
}
