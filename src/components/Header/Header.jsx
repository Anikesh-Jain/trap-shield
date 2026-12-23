/**
 * TRAPSHIELD Header Component
 *
 * Frosted-glass navigation bar with:
 * - Shield + Detective emblem and TRAPSHIELD wordmark on the left
 * - Home, Scan, History (authenticated), Admin (admin role) with animated lime active pill
 * - Distinct Light / Dark Mode segmented toggle & dedicated Privacy Policy icon
 * - Profile avatar + dropdown on the right (or Sign In / Sign Up for guests)
 */

import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import './Header.css';

export function TrapShieldLogo({ className = '' }) {
  return (
    <svg
      className={className}
      viewBox="0 0 36 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M18 2L4 7.5V18.5C4 27.6 10 34.8 18 38C26 34.8 32 27.6 32 18.5V7.5L18 2Z"
        fill="#161512"
        stroke="#C6F432"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M12.5 16.5L14.3 11.2C14.6 10.4 15.4 10 16.2 10.2L18 10.7L19.8 10.2C20.6 10 21.4 10.4 21.7 11.2L23.5 16.5H12.5Z"
        fill="#C6F432"
      />
      <path
        d="M9.5 16.8C13.5 15.6 22.5 15.6 26.5 16.8C25.2 18 21.8 18.6 18 18.6C14.2 18.6 10.8 18 9.5 16.8Z"
        fill="#C6F432"
      />
      <path
        d="M12.2 21.5C12.2 20.6 13 20 13.9 20.2L17.2 21C17.7 21.1 18.3 21.1 18.8 21L22.1 20.2C23 20 23.8 20.6 23.8 21.5C23.6 24.4 21.2 26.6 18 26.6C14.8 26.6 12.4 24.4 12.2 21.5Z"
        fill="#C6F432"
      />
    </svg>
  );
}

export function Header({
  currentView,
  onNavigate,
  onOpenAuth,
  onOpenAccount,
  onOpenPrivacy,
  theme,
  onToggleTheme,
}) {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleNavClick = (view) => {
    onNavigate(view);
    setMobileMenuOpen(false);
  };

  const getUserInitials = () => {
    if (!user?.email) return 'TS';
    const name = user.email.split('@')[0];
    const parts = name.split(/[._-]/).filter(Boolean);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const getDisplayName = () => {
    if (!user?.email) return 'User';
    const raw = user.email.split('@')[0];
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  };

  return (
    <header className="ts-header-wrapper">
      <div className="ts-header-bar">
        {/* Left: Brand */}
        <button
          type="button"
          className="ts-header-brand"
          onClick={() => handleNavClick('home')}
          aria-label="TRAPSHIELD Home"
        >
          <TrapShieldLogo className="ts-header-logo-svg" />
          <span className="ts-header-wordmark">
            <span className="ts-wordmark-trap">TRAP</span>
            <span className="ts-wordmark-shield">SHIELD</span>
          </span>
        </button>

        <span className="ts-header-divider" aria-hidden="true" />

        {/* Center: Primary Navigation */}
        <nav className={`ts-header-nav ${mobileMenuOpen ? 'is-open' : ''}`} aria-label="Primary">
          <button
            type="button"
            className={`ts-nav-pill ${currentView === 'home' ? 'is-active' : ''}`}
            aria-current={currentView === 'home' ? 'page' : undefined}
            onClick={() => handleNavClick('home')}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z" />
            </svg>
            <span>Home</span>
          </button>

          <button
            type="button"
            className={`ts-nav-pill ${currentView === 'scan' ? 'is-active' : ''}`}
            aria-current={currentView === 'scan' ? 'page' : undefined}
            onClick={() => handleNavClick('scan')}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <span>Scan</span>
          </button>

          {isAuthenticated && (
            <button
              type="button"
              className={`ts-nav-pill ${currentView === 'history' ? 'is-active' : ''}`}
              aria-current={currentView === 'history' ? 'page' : undefined}
              onClick={() => handleNavClick('history')}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                <path d="M3 3v5h5" />
                <path d="M12 7v5l3 2" />
              </svg>
              <span>History</span>
            </button>
          )}

          {isAdmin && (
            <button
              type="button"
              className={`ts-nav-pill ${currentView === 'admin' ? 'is-active' : ''}`}
              aria-current={currentView === 'admin' ? 'page' : undefined}
              onClick={() => handleNavClick('admin')}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
              </svg>
              <span>Admin</span>
            </button>
          )}
        </nav>

        {/* Right: Theme Switcher, Privacy Policy Icon, Profile/Auth */}
        <div className="ts-header-right">
          {/* Segmented Light / Dark Mode Switch */}
          <div className="ts-theme-switcher" role="group" aria-label="Color Theme">
            <button
              type="button"
              className={`ts-theme-btn ${theme === 'light' ? 'is-selected' : ''}`}
              onClick={() => onToggleTheme('light')}
              aria-pressed={theme === 'light'}
              title="Light Mode"
              aria-label="Light Mode"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            </button>
            <button
              type="button"
              className={`ts-theme-btn ${theme === 'dark' ? 'is-selected' : ''}`}
              onClick={() => onToggleTheme('dark')}
              aria-pressed={theme === 'dark'}
              title="Dark Mode"
              aria-label="Dark Mode"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            </button>
          </div>

          {/* Distinct Privacy Policy Icon */}
          <button
            type="button"
            className="ts-privacy-icon-btn"
            onClick={onOpenPrivacy}
            title="Privacy Policy & Data Retention"
            aria-label="Privacy Policy & Data Retention"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <rect x="9" y="13" width="6" height="4" rx="1" />
              <path d="M10.5 13v-1.2a1.5 1.5 0 0 1 3 0V13" />
            </svg>
          </button>

          <span className="ts-header-divider ts-divider-right" aria-hidden="true" />

          {isAuthenticated ? (
            <div className="ts-profile-dropdown-wrap" ref={dropdownRef}>
              <button
                type="button"
                className="ts-profile-trigger"
                onClick={() => setDropdownOpen((o) => !o)}
                aria-expanded={dropdownOpen}
                aria-haspopup="true"
              >
                <span className="ts-avatar-circle">{getUserInitials()}</span>
                <span className="ts-profile-name">{getDisplayName()}</span>
                <svg className={`ts-chevron ${dropdownOpen ? 'is-rotated' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {dropdownOpen && (
                <div className="ts-profile-menu" role="menu">
                  <div className="ts-profile-menu-header">
                    <span className="ts-menu-email">{user.email}</span>
                    <span className="ts-menu-role">{isAdmin ? 'Administrator' : 'Examiner'}</span>
                  </div>
                  <div className="ts-menu-divider" />
                  <button
                    type="button"
                    className="ts-menu-item"
                    role="menuitem"
                    onClick={() => { setDropdownOpen(false); onOpenAccount(); }}
                  >
                    Examiner Profile
                  </button>
                  <button
                    type="button"
                    className="ts-menu-item"
                    role="menuitem"
                    onClick={() => { setDropdownOpen(false); handleNavClick('history'); }}
                  >
                    Scan History
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      className="ts-menu-item"
                      role="menuitem"
                      onClick={() => { setDropdownOpen(false); handleNavClick('admin'); }}
                    >
                      Admin Console
                    </button>
                  )}
                  <button
                    type="button"
                    className="ts-menu-item"
                    role="menuitem"
                    onClick={() => { setDropdownOpen(false); onOpenPrivacy(); }}
                  >
                    Privacy &amp; Retention
                  </button>
                  <div className="ts-menu-divider" />
                  <button
                    type="button"
                    className="ts-menu-item ts-menu-item-danger"
                    role="menuitem"
                    onClick={async () => {
                      setDropdownOpen(false);
                      await logout();
                      handleNavClick('home');
                    }}
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="ts-auth-actions">
              <button
                type="button"
                className="ts-btn-signin"
                onClick={() => onOpenAuth('login')}
              >
                Sign In
              </button>
              <button
                type="button"
                className="ts-btn-signup"
                onClick={() => onOpenAuth('register')}
              >
                Sign Up
              </button>
            </div>
          )}

          <button
            type="button"
            className="ts-mobile-menu-btn"
            onClick={() => setMobileMenuOpen((o) => !o)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {mobileMenuOpen ? (
                <>
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </>
              ) : (
                <>
                  <line x1="4" y1="7" x2="20" y2="7" />
                  <line x1="4" y1="12" x2="20" y2="12" />
                  <line x1="4" y1="17" x2="20" y2="17" />
                </>
              )}
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
