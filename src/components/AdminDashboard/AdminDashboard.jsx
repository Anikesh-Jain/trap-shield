/**
 * TRAPSHIELD Owner Operations Portal (AdminDashboard)
 *
 * SERVER-SIDE AUTHORIZATION:
 * Every endpoint requires an active session with role: 'admin'.
 * Sections load data on demand when selected.
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { api } from '../../api/client.js';
import { analyze, ANALYSIS_TYPES } from '../../detection/index.js';
import { getRulesForType } from '../../detection/rules/index.js';
import './AdminDashboard.css';

const SECTIONS = [
  { id: 'overview', label: 'Overview', accent: 'lime' },
  { id: 'users', label: 'User Management', accent: 'pink' },
  { id: 'scans', label: 'Scan Management', accent: 'yellow' },
  { id: 'reports', label: 'Scam Reports', accent: 'orange' },
  { id: 'threatIntel', label: 'Threat Intelligence', accent: 'orange' },
  { id: 'engine', label: 'Detection Engine', accent: 'lime' },
  { id: 'security', label: 'Security Monitoring', accent: 'critical' },
  { id: 'audit', label: 'Audit Trail', accent: 'mint' },
  { id: 'health', label: 'System Health', accent: 'mint' },
];

function SectionIcon({ id }) {
  switch (id) {
    case 'overview':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
        </svg>
      );
    case 'users':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case 'scans':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
      );
    case 'reports':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
          <line x1="4" y1="22" x2="4" y2="15" />
        </svg>
      );
    case 'threatIntel':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
        </svg>
      );
    case 'engine':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );
    case 'security':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
          <line x1="12" y1="9" x2="12" y2="13" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
      );
    case 'audit':
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
          <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
          <path d="M12 11h4M12 16h4M8 11h.01M8 16h.01" />
        </svg>
      );
    case 'health':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2" y="3" width="20" height="8" rx="2" />
          <rect x="2" y="13" width="20" height="8" rx="2" />
          <line x1="6" y1="7" x2="6.01" y2="7" />
          <line x1="6" y1="17" x2="6.01" y2="17" />
        </svg>
      );
  }
}

function formatUptime(sec) {
  if (typeof sec !== 'number') return 'Unavailable';
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return `${h}h ${m}m ${s}s`;
}

export function AdminDashboard({ onClose, onReturnHome, onOpenScanReport }) {
  const [activeSection, setActiveSection] = useState('overview');
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  // 1. Overview
  const [stats, setStats] = useState(null);

  // 2. User Management
  const [users, setUsers] = useState([]);
  const [usersPagination, setUsersPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [userSearch, setUserSearch] = useState('');
  const [userStatusFilter, setUserStatusFilter] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedUserScans, setSelectedUserScans] = useState([]);

  // 3. Scan Management
  const [allScans, setAllScans] = useState([]);
  const [scansPagination, setScansPagination] = useState({ page: 1, limit: 15, total: 0, totalPages: 1 });
  const [scanSearch, setScanSearch] = useState('');
  const [scanTypeFilter, setScanTypeFilter] = useState('');
  const [scanRiskFilter, setScanRiskFilter] = useState('');
  const [scanFrom, setScanFrom] = useState('');
  const [scanTo, setScanTo] = useState('');

  // 4. Threat Intelligence
  const [threatIntel, setThreatIntel] = useState(null);

  // 5. Detection Engine (Read-only rules + live sandbox)
  const [engineTab, setEngineTab] = useState(ANALYSIS_TYPES.MESSAGE);
  const [sandboxInput, setSandboxInput] = useState('');
  const [sandboxResult, setSandboxResult] = useState(null);

  // 6. Security Monitoring
  const [securityData, setSecurityData] = useState(null);
  const [securityTypeFilter, setSecurityTypeFilter] = useState('');

  // 7. Audit Trail
  const [auditLogs, setAuditLogs] = useState([]);
  const [auditPagination, setAuditPagination] = useState({ page: 1, limit: 50, total: 0, totalPages: 1 });
  const [auditActionFilter, setAuditActionFilter] = useState('');
  const [auditTargetFilter, setAuditTargetFilter] = useState('');
  const [auditFrom, setAuditFrom] = useState('');
  const [auditTo, setAuditTo] = useState('');

  // 8. System Health
  const [systemHealth, setSystemHealth] = useState(null);

  // 9. Citizen Scam Reports
  const [adminReports, setAdminReports] = useState([]);
  const [reportStatusFilter, setReportStatusFilter] = useState('');

  const loadOverview = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const res = await api.admin.getStats();
      setStats(res.data);
    } catch (err) {
      setError(err.message || 'Failed to load platform overview.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadUsers = useCallback(async (page = 1, search = userSearch, status = userStatusFilter) => {
    setIsLoading(true);
    setError('');
    try {
      const res = await api.admin.getUsers({ page, limit: 20, search, status });
      setUsers(res.data.users || []);
      setUsersPagination(res.data.pagination || { page: 1, limit: 20, total: 0, totalPages: 1 });
    } catch (err) {
      setError(err.message || 'Failed to retrieve registered examiners.');
    } finally {
      setIsLoading(false);
    }
  }, [userSearch, userStatusFilter]);

  const loadUserScans = async (user) => {
    setIsLoading(true);
    setError('');
    setSelectedUser(user);
    try {
      const res = await api.admin.getUserScans(user.id);
      setSelectedUserScans(res.data.scans || []);
    } catch (err) {
      setError(err.message || 'Failed to retrieve scans for this user.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleUserStatus = async (user) => {
    const nextStatus = !user.isActive;
    const promptMessage = nextStatus
      ? `Reactivate account for ${user.email}?`
      : `Suspend account for ${user.email}? This will immediately invalidate active sessions.`;

    if (!window.confirm(promptMessage)) return;

    try {
      await api.admin.updateUserStatus(user.id, nextStatus);
      setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, isActive: nextStatus } : u)));
      if (selectedUser?.id === user.id) {
        setSelectedUser((prev) => ({ ...prev, isActive: nextStatus }));
      }
      setActionMessage(`Account for ${user.email} was ${nextStatus ? 'reactivated' : 'suspended'}.`);
      setTimeout(() => setActionMessage(''), 4000);
    } catch (err) {
      setError(err.message || 'Failed to update user status.');
    }
  };

  const loadScans = useCallback(async (page = 1) => {
    setIsLoading(true);
    setError('');
    try {
      const res = await api.admin.getScans({
        page,
        limit: 15,
        search: scanSearch,
        type: scanTypeFilter,
        riskLevel: scanRiskFilter,
        from: scanFrom,
        to: scanTo,
      });
      setAllScans(res.data.scans || []);
      setScansPagination(res.data.pagination || { page: 1, limit: 15, total: 0, totalPages: 1 });
    } catch (err) {
      setError(err.message || 'Failed to retrieve registered scans.');
    } finally {
      setIsLoading(false);
    }
  }, [scanSearch, scanTypeFilter, scanRiskFilter, scanFrom, scanTo]);

  const loadThreatIntel = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const res = await api.admin.getThreatIntel();
      setThreatIntel(res.data);
    } catch (err) {
      setError(err.message || 'Failed to load threat intelligence.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadSecurityEvents = useCallback(async (eventType = securityTypeFilter) => {
    setIsLoading(true);
    setError('');
    try {
      const res = await api.admin.getSecurityEvents({ eventType, limit: 50 });
      setSecurityData(res.data);
    } catch (err) {
      setError(err.message || 'Failed to load security monitoring events.');
    } finally {
      setIsLoading(false);
    }
  }, [securityTypeFilter]);

  const loadAuditLogs = useCallback(async (page = 1) => {
    setIsLoading(true);
    setError('');
    try {
      const res = await api.admin.getAuditLogs({
        page,
        limit: 50,
        action: auditActionFilter,
        target: auditTargetFilter,
        from: auditFrom,
        to: auditTo,
      });
      setAuditLogs(res.data.logs || []);
      setAuditPagination(res.data.pagination || { page: 1, limit: 50, total: 0, totalPages: 1 });
    } catch (err) {
      setError(err.message || 'Failed to load audit trail.');
    } finally {
      setIsLoading(false);
    }
  }, [auditActionFilter, auditTargetFilter, auditFrom, auditTo]);

  const loadSystemHealth = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const res = await api.admin.getSystemHealth();
      setSystemHealth(res.data);
    } catch (err) {
      setError(err.message || 'Failed to load system health metrics.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadAdminReports = useCallback(async (status = reportStatusFilter) => {
    setIsLoading(true);
    setError('');
    try {
      const res = await api.admin.getReports({ page: 1, limit: 30, status });
      setAdminReports(res.data.reports || []);
    } catch (err) {
      setError(err.message || 'Failed to load citizen scam reports.');
    } finally {
      setIsLoading(false);
    }
  }, [reportStatusFilter]);

  const handleUpdateReportStatus = async (reportId, nextStatus) => {
    try {
      await api.admin.updateReportStatus(reportId, { status: nextStatus });
      setAdminReports((prev) => prev.map((r) => (r.id === reportId ? { ...r, status: nextStatus } : r)));
      setActionMessage(`Report marked as ${nextStatus.replace(/_/g, ' ')}.`);
      setTimeout(() => setActionMessage(''), 3500);
    } catch (err) {
      setError(err.message || 'Failed to update report status.');
    }
  };

  useEffect(() => {
    if (!mobileDrawerOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileDrawerOpen]);

  // Load section data on demand
  useEffect(() => {
    setError('');
    if (activeSection === 'overview') loadOverview();
    if (activeSection === 'users') loadUsers(1);
    if (activeSection === 'scans') loadScans(1);
    if (activeSection === 'threatIntel') loadThreatIntel();
    if (activeSection === 'security') loadSecurityEvents();
    if (activeSection === 'audit') loadAuditLogs(1);
    if (activeSection === 'health') loadSystemHealth();
    if (activeSection === 'reports') loadAdminReports();
  }, [
    activeSection,
    loadOverview,
    loadUsers,
    loadScans,
    loadThreatIntel,
    loadSecurityEvents,
    loadAuditLogs,
    loadSystemHealth,
    loadAdminReports,
  ]);

  const engineRules = useMemo(() => {
    try {
      return getRulesForType(engineTab);
    } catch {
      return [];
    }
  }, [engineTab]);

  const handleRunSandbox = () => {
    if (!sandboxInput.trim()) return;
    const res = analyze({ type: engineTab, input: sandboxInput.trim() });
    setSandboxResult(res);
  };

  return (
    <div className="ops-portal-shell">
      {/* Mobile Drawer Backdrop */}
      {mobileDrawerOpen && (
        <div
          className="ops-drawer-backdrop"
          onClick={() => setMobileDrawerOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Navigation */}
      <aside
        className={`ops-sidebar ${mobileDrawerOpen ? 'is-drawer-open' : ''}`}
        aria-label="Operations Portal Sections"
      >
        <div className="ops-sidebar-header">
          <div className="ops-sidebar-header-row">
            <div>
              <span className="ops-owner-badge">OWNER PORTAL</span>
              <h2 className="ops-sidebar-title">TRAPSHIELD Ops</h2>
              <p className="ops-sidebar-sub">Server-Verified Control</p>
            </div>
            <button
              type="button"
              className="ops-drawer-close"
              onClick={() => setMobileDrawerOpen(false)}
              aria-label="Close sections drawer"
            >
              ✕
            </button>
          </div>
        </div>

        <nav className="ops-sidebar-nav">
          {SECTIONS.map((sec) => (
            <button
              key={sec.id}
              type="button"
              className={`ops-nav-item accent-${sec.accent} ${activeSection === sec.id ? 'is-active' : ''}`}
              aria-current={activeSection === sec.id ? 'page' : undefined}
              onClick={() => {
                setActiveSection(sec.id);
                setMobileDrawerOpen(false);
              }}
            >
              <span className="ops-nav-icon">
                <SectionIcon id={sec.id} />
              </span>
              <span className="ops-nav-label">{sec.label}</span>
            </button>
          ))}
        </nav>

        <div className="ops-sidebar-footer">
          {onReturnHome && (
            <button type="button" className="ops-btn-citizen" onClick={onReturnHome}>
              Return to Citizen Dashboard
            </button>
          )}
          <button type="button" className="ops-btn-scanner" onClick={onClose}>
            ← Return to Scanner
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="ops-main">
        <div className="ops-topbar">
          <div className="ops-topbar-left">
            <button
              type="button"
              className="ops-drawer-toggle"
              onClick={() => setMobileDrawerOpen(true)}
              aria-expanded={mobileDrawerOpen}
              aria-label="Open operations sections"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
              <span>Sections</span>
            </button>
            <div>
              <h1 className="ops-section-heading">
                {SECTIONS.find((s) => s.id === activeSection)?.label}
              </h1>
              <p className="ops-section-sub">
                Owner-only telemetry and governance • All mutations are audit logged
              </p>
            </div>
          </div>
          <div className="ops-topbar-actions">
            {onReturnHome && (
              <button type="button" className="ops-btn-citizen-inline" onClick={onReturnHome}>
                Return to Citizen Dashboard
              </button>
            )}
            <button type="button" className="ops-btn-scanner-inline" onClick={onClose}>
              ← Return to Scanner
            </button>
          </div>
        </div>

        {actionMessage && (
          <div className="ops-banner ops-banner-success" role="status">
            ✓ {actionMessage}
          </div>
        )}

        {error && (
          <div className="ops-banner ops-banner-error" role="alert">
            ⚠ {error}
          </div>
        )}

        {/* 1. OVERVIEW */}
        {activeSection === 'overview' && (
          <div className="ops-section-body">
            {isLoading && !stats ? (
              <div className="ops-loading">Loading platform overview…</div>
            ) : stats ? (
              <>
                <div className="ops-kpi-grid">
                  <div className="ops-kpi-card kpi-lime">
                    <span className="ops-kpi-label">Total Users</span>
                    <span className="ops-kpi-val">{stats.users.total}</span>
                    <span className="ops-kpi-sub">{stats.users.active} Active • {stats.users.suspended} Suspended</span>
                  </div>
                  <div className="ops-kpi-card kpi-orange">
                    <span className="ops-kpi-label">Saved Registered Scans</span>
                    <span className="ops-kpi-val">{stats.scans.totalSavedRegisteredScans}</span>
                    <span className="ops-kpi-sub">90-Day TTL Archive</span>
                  </div>
                  <div className="ops-kpi-card kpi-pink">
                    <span className="ops-kpi-label">Guest Scans (Metadata)</span>
                    <span className="ops-kpi-val">{stats.scans.totalGuestScansLogged}</span>
                    <span className="ops-kpi-sub">Zero Payload Retention</span>
                  </div>
                  <div className="ops-kpi-card kpi-mint">
                    <span className="ops-kpi-label">Guest Breakdown</span>
                    <span className="ops-kpi-val">
                      {Object.values(stats.scans.guestByType || {}).reduce((a, b) => a + b, 0)}
                    </span>
                    <span className="ops-kpi-sub">
                      MSG {stats.scans.guestByType?.MESSAGE || 0} • URL {stats.scans.guestByType?.URL || 0} • JOB {stats.scans.guestByType?.JOB_OFFER || 0}
                    </span>
                  </div>
                </div>

                {/* Threat Distribution */}
                <div className="ops-card">
                  <h3 className="ops-card-title">Threat Classification Spectrum</h3>
                  <div className="ops-risk-grid">
                    <div className="ops-risk-box risk-critical">
                      <span className="ops-risk-count">{stats.scans.riskDistribution.CRITICAL || 0}</span>
                      <span className="ops-risk-label">Critical</span>
                    </div>
                    <div className="ops-risk-box risk-high">
                      <span className="ops-risk-count">{stats.scans.riskDistribution.HIGH || 0}</span>
                      <span className="ops-risk-label">High</span>
                    </div>
                    <div className="ops-risk-box risk-elevated">
                      <span className="ops-risk-count">
                        {(stats.scans.riskDistribution.ELEVATED || 0) + (stats.scans.riskDistribution.MEDIUM || 0)}
                      </span>
                      <span className="ops-risk-label">Elevated</span>
                    </div>
                    <div className="ops-risk-box risk-low">
                      <span className="ops-risk-count">
                        {(stats.scans.riskDistribution.LOW_INCONCLUSIVE || 0) + (stats.scans.riskDistribution.LOW || 0)}
                      </span>
                      <span className="ops-risk-label">Low / Inconclusive</span>
                    </div>
                  </div>
                </div>

                {/* 14-Day Scan Activity & Recent Events */}
                <div className="ops-two-col">
                  <div className="ops-card">
                    <h3 className="ops-card-title">14-Day Scan Activity</h3>
                    <div className="ops-activity-bars">
                      {(() => {
                        const days = stats.scans.activityOverTime || [];
                        const maxVal = Math.max(1, ...days.map((d) => d.total));
                        return days.map((d) => (
                          <div key={d.date} className="ops-bar-col" title={`${d.date}: ${d.total} scans (${d.registered} reg, ${d.guest} guest)`}>
                            <span className="ops-bar-count">{d.total > 0 ? d.total : ''}</span>
                            <div className="ops-bar-track">
                              <div
                                className="ops-bar-fill"
                                style={{ height: `${Math.max(4, Math.round((d.total / maxVal) * 100))}%` }}
                              />
                            </div>
                            <span className="ops-bar-date">{d.date.slice(5)}</span>
                          </div>
                        ));
                      })()}
                    </div>
                  </div>

                  <div className="ops-card">
                    <h3 className="ops-card-title">Recent Admin Events</h3>
                    {stats.recentEvents?.length > 0 ? (
                      <ul className="ops-event-list">
                        {stats.recentEvents.map((ev) => (
                          <li key={ev._id} className="ops-event-row">
                            <span className={`audit-action-tag action-${(ev.action || '').toLowerCase()}`}>{ev.action}</span>
                            <span className="ops-event-target">{ev.targetUserEmail || ev.adminEmail}</span>
                            <span className="ops-event-time">{new Date(ev.createdAt).toLocaleDateString()}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="ops-empty-text">No administrative events recorded yet.</p>
                    )}
                  </div>
                </div>
              </>
            ) : null}
          </div>
        )}

        {/* 2. USER MANAGEMENT */}
        {activeSection === 'users' && (
          <div className="ops-section-body">
            <form
              className="ops-filter-bar"
              onSubmit={(e) => { e.preventDefault(); loadUsers(1, userSearch, userStatusFilter); }}
            >
              <input
                type="search"
                className="ops-input"
                placeholder="Search by email…"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
              />
              <select
                className="ops-select"
                value={userStatusFilter}
                onChange={(e) => {
                  setUserStatusFilter(e.target.value);
                  loadUsers(1, userSearch, e.target.value);
                }}
              >
                <option value="">All Statuses</option>
                <option value="active">Active</option>
                <option value="suspended">Suspended</option>
              </select>
              <button type="submit" className="ops-btn-primary">Search</button>
            </form>

            {isLoading && users.length === 0 ? (
              <div className="ops-loading">Loading user directory…</div>
            ) : users.length === 0 ? (
              <div className="ops-empty-card">No matching user accounts found.</div>
            ) : (
              <div className="ops-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th>Scans</th>
                      <th>Registered</th>
                      <th style={{ textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id} className={!u.isActive ? 'row-suspended' : ''}>
                        <td><strong>{u.email}</strong></td>
                        <td>
                          <span className={`table-role-tag ${u.role === 'admin' ? 'tag-admin' : 'tag-user'}`}>{u.role}</span>
                        </td>
                        <td>
                          <span className={`table-status-tag ${u.isActive ? 'status-active' : 'status-suspended'}`}>
                            {u.isActive ? 'Active' : 'Suspended'}
                          </span>
                        </td>
                        <td>{u.totalScans}</td>
                        <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                        <td style={{ textAlign: 'right' }}>
                          <div className="table-actions-group">
                            <button type="button" className="table-btn-inspect" onClick={() => loadUserScans(u)}>
                              Details ({u.totalScans})
                            </button>
                            {u.role !== 'admin' && (
                              <button
                                type="button"
                                className={`table-btn-status ${u.isActive ? 'btn-suspend' : 'btn-activate'}`}
                                onClick={() => handleToggleUserStatus(u)}
                              >
                                {u.isActive ? 'Suspend' : 'Reactivate'}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {usersPagination.totalPages > 1 && (
              <div className="admin-pagination">
                <button type="button" className="pagination-btn" disabled={usersPagination.page <= 1} onClick={() => loadUsers(usersPagination.page - 1)}>
                  ← Prev
                </button>
                <span>Page {usersPagination.page} of {usersPagination.totalPages}</span>
                <button type="button" className="pagination-btn" disabled={usersPagination.page >= usersPagination.totalPages} onClick={() => loadUsers(usersPagination.page + 1)}>
                  Next →
                </button>
              </div>
            )}

            {selectedUser && (
              <div className="ops-card ops-detail-drawer">
                <div className="ops-detail-header">
                  <div>
                    <h3 className="ops-card-title">User Details: {selectedUser.email}</h3>
                    <p className="ops-section-sub">
                      Role: {selectedUser.role} • Status: {selectedUser.isActive ? 'Active' : 'Suspended'} • Last Login: {selectedUser.lastLoginAt ? new Date(selectedUser.lastLoginAt).toLocaleString() : 'Never'}
                    </p>
                  </div>
                  <button type="button" className="pagination-btn" onClick={() => setSelectedUser(null)}>Close</button>
                </div>

                {selectedUserScans.length === 0 ? (
                  <p className="ops-empty-text">No saved scans for this user.</p>
                ) : (
                  <div className="user-scans-list">
                    {selectedUserScans.map((s) => (
                      <div key={s.id} className="user-scan-card">
                        <div className="user-scan-card-top">
                          <span className={`history-type-tag type-${(s.analysisType || 'message').toLowerCase()}`}>{s.analysisType}</span>
                          <span className="user-scan-date">{new Date(s.createdAt).toLocaleString()}</span>
                          <span className={`history-risk-badge risk-badge-${(s.riskClassification?.level || 'low').toLowerCase()}`}>
                            Score {s.riskScore} • {s.riskClassification?.level}
                          </span>
                        </div>
                        <pre className="payload-box-code">{s.submittedContent}</pre>
                        {onOpenScanReport && (
                          <button type="button" className="user-scan-open-report-btn" onClick={() => onOpenScanReport(s)}>
                            Open Full Report →
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 3. SCAN MANAGEMENT */}
        {activeSection === 'scans' && (
          <div className="ops-section-body">
            <form
              className="ops-filter-bar"
              onSubmit={(e) => { e.preventDefault(); loadScans(1); }}
            >
              <input
                type="search"
                className="ops-input"
                placeholder="Search scan payload…"
                value={scanSearch}
                onChange={(e) => setScanSearch(e.target.value)}
              />
              <select className="ops-select" value={scanTypeFilter} onChange={(e) => setScanTypeFilter(e.target.value)}>
                <option value="">All Scanners</option>
                <option value="MESSAGE">Message</option>
                <option value="URL">URL</option>
                <option value="JOB_OFFER">Job Offer</option>
              </select>
              <select className="ops-select" value={scanRiskFilter} onChange={(e) => setScanRiskFilter(e.target.value)}>
                <option value="">All Risk Levels</option>
                <option value="CRITICAL">Critical</option>
                <option value="HIGH">High</option>
                <option value="ELEVATED">Elevated</option>
                <option value="LOW_INCONCLUSIVE">Low / Inconclusive</option>
              </select>
              <input type="date" className="ops-input ops-input-date" value={scanFrom} onChange={(e) => setScanFrom(e.target.value)} aria-label="From date" />
              <input type="date" className="ops-input ops-input-date" value={scanTo} onChange={(e) => setScanTo(e.target.value)} aria-label="To date" />
              <button type="submit" className="ops-btn-primary">Filter</button>
            </form>

            {isLoading && allScans.length === 0 ? (
              <div className="ops-loading">Loading registered scans…</div>
            ) : allScans.length === 0 ? (
              <div className="ops-empty-card">No registered scans match the selected filters. (Guest payloads are never stored.)</div>
            ) : (
              <div className="ops-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Type</th>
                      <th>User</th>
                      <th>Payload Preview</th>
                      <th>Risk</th>
                      <th>Date</th>
                      <th style={{ textAlign: 'right' }}>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allScans.map((s) => (
                      <tr key={s.id}>
                        <td><span className={`history-type-tag type-${(s.analysisType || 'message').toLowerCase()}`}>{s.analysisType}</span></td>
                        <td>{s.userEmail}</td>
                        <td className="ops-payload-cell">{s.submittedContent?.slice(0, 72)}{s.submittedContent?.length > 72 ? '…' : ''}</td>
                        <td>
                          <span className={`history-risk-badge risk-badge-${(s.riskClassification?.level || 'low').toLowerCase()}`}>
                            {s.riskScore} ({s.riskClassification?.level})
                          </span>
                        </td>
                        <td>{new Date(s.createdAt).toLocaleDateString()}</td>
                        <td style={{ textAlign: 'right' }}>
                          {onOpenScanReport && (
                            <button type="button" className="table-btn-inspect" onClick={() => onOpenScanReport(s)}>
                              Inspect
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {scansPagination.totalPages > 1 && (
              <div className="admin-pagination">
                <button type="button" className="pagination-btn" disabled={scansPagination.page <= 1} onClick={() => loadScans(scansPagination.page - 1)}>
                  ← Prev
                </button>
                <span>Page {scansPagination.page} of {scansPagination.totalPages} ({scansPagination.total} scans)</span>
                <button type="button" className="pagination-btn" disabled={scansPagination.page >= scansPagination.totalPages} onClick={() => loadScans(scansPagination.page + 1)}>
                  Next →
                </button>
              </div>
            )}
          </div>
        )}

        {/* 4. THREAT INTELLIGENCE */}
        {activeSection === 'threatIntel' && (
          <div className="ops-section-body">
            {isLoading && !threatIntel ? (
              <div className="ops-loading">Aggregating threat intelligence…</div>
            ) : threatIntel ? (
              <div className="ops-two-col">
                <div className="ops-card">
                  <h3 className="ops-card-title">Most Common Threat Indicators</h3>
                  {threatIntel.topIndicators?.length > 0 ? (
                    <ul className="ops-event-list">
                      {threatIntel.topIndicators.map((ind) => (
                        <li key={ind.id} className="ops-event-row">
                          <span className={`history-risk-badge risk-badge-${(ind.severity || 'medium').toLowerCase()}`}>{ind.severity}</span>
                          <span className="ops-event-target">{ind.title}</span>
                          <strong className="ops-count-pill">{ind.count}×</strong>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="ops-empty-text">No indicator detections recorded in saved scans yet.</p>
                  )}
                </div>

                <div className="ops-card">
                  <h3 className="ops-card-title">Threat Breakdown by Scanner Type</h3>
                  {threatIntel.byScannerType?.length > 0 ? (
                    <div className="ops-type-stats">
                      {threatIntel.byScannerType.map((t) => (
                        <div key={t.analysisType} className="ops-type-stat-row">
                          <span className={`history-type-tag type-${(t.analysisType || 'message').toLowerCase()}`}>{t.analysisType}</span>
                          <span>Total: <strong>{t.total}</strong></span>
                          <span>Avg Score: <strong>{t.avgScore}</strong></span>
                          <span>High/Critical: <strong>{t.highOrCritical}</strong></span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="ops-empty-text">No scanner breakdown available yet.</p>
                  )}

                  <h4 className="ops-sub-title">High &amp; Critical 14-Day Trend</h4>
                  <div className="ops-activity-bars ops-bars-compact">
                    {(() => {
                      const days = threatIntel.highRiskTrend || [];
                      const maxVal = Math.max(1, ...days.map((d) => d.count));
                      return days.map((d) => (
                        <div key={d.date} className="ops-bar-col" title={`${d.date}: ${d.count} high/critical`}>
                          <div className="ops-bar-track">
                            <div
                              className="ops-bar-fill ops-bar-critical"
                              style={{ height: `${Math.max(4, Math.round((d.count / maxVal) * 100))}%` }}
                            />
                          </div>
                          <span className="ops-bar-date">{d.date.slice(5)}</span>
                        </div>
                      ));
                    })()}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        )}

        {/* 5. DETECTION ENGINE (Read-Only Rules + Sandbox) */}
        {activeSection === 'engine' && (
          <div className="ops-section-body">
            <div className="ops-card">
              <div className="ops-detail-header">
                <div>
                  <h3 className="ops-card-title">Rule Registry (Read-Only)</h3>
                  <p className="ops-section-sub">Production heuristic rules are immutable at runtime for deterministic safety.</p>
                </div>
                <div className="ops-pill-group">
                  {[ANALYSIS_TYPES.MESSAGE, ANALYSIS_TYPES.URL, ANALYSIS_TYPES.JOB_OFFER].map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={`ops-filter-pill ${engineTab === t ? 'is-active' : ''}`}
                      onClick={() => setEngineTab(t)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="ops-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Rule ID</th>
                      <th>Name</th>
                      <th>Category</th>
                      <th>Severity</th>
                      <th>Weight</th>
                    </tr>
                  </thead>
                  <tbody>
                    {engineRules.map((r) => (
                      <tr key={r.id}>
                        <td><code>{r.id}</code></td>
                        <td>
                          <strong>{r.name}</strong>
                          <div className="ops-rule-desc">{r.description}</div>
                        </td>
                        <td>{r.category}</td>
                        <td><span className={`history-risk-badge risk-badge-${(r.severity || 'medium').toLowerCase()}`}>{r.severity}</span></td>
                        <td><strong>{r.baseWeight}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="ops-card">
              <h3 className="ops-card-title">Offline Rule Sandbox ({engineTab})</h3>
              <p className="ops-section-sub">Test sample payloads against the live client heuristic engine without persisting to the database.</p>
              <textarea
                className="ops-textarea"
                rows={3}
                placeholder={`Enter sample ${engineTab} input to test rules…`}
                value={sandboxInput}
                onChange={(e) => setSandboxInput(e.target.value)}
              />
              <div className="ops-sandbox-actions">
                <button type="button" className="ops-btn-primary" onClick={handleRunSandbox}>
                  Run Sandbox Evaluation
                </button>
                {sandboxResult && (
                  <span className={`history-risk-badge risk-badge-${(sandboxResult.riskClassification?.level || 'low').toLowerCase()}`}>
                    Score: {sandboxResult.riskScore}/100 • {sandboxResult.riskClassification?.level} ({sandboxResult.detectedIndicators?.length || 0} rules matched)
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 6. SECURITY MONITORING */}
        {activeSection === 'security' && (
          <div className="ops-section-body">
            <div className="ops-filter-bar">
              <select
                className="ops-select"
                value={securityTypeFilter}
                onChange={(e) => {
                  setSecurityTypeFilter(e.target.value);
                  loadSecurityEvents(e.target.value);
                }}
              >
                <option value="">All Recorded Security Events</option>
                <option value="FAILED_LOGIN">Failed Logins</option>
                <option value="RATE_LIMIT_HIT">Rate-Limit Events</option>
                <option value="DENIED_ADMIN_ACCESS">Denied Admin Requests</option>
              </select>
              <button type="button" className="ops-btn-primary" onClick={() => loadSecurityEvents()}>Refresh</button>
            </div>

            {isLoading && !securityData ? (
              <div className="ops-loading">Loading security telemetry…</div>
            ) : securityData ? (
              <>
                <div className="ops-kpi-grid ops-kpi-3">
                  <div className="ops-kpi-card kpi-orange">
                    <span className="ops-kpi-label">Failed Logins</span>
                    <span className="ops-kpi-val">{securityData.summary?.FAILED_LOGIN || 0}</span>
                    <span className="ops-kpi-sub">30-Day Retained Events</span>
                  </div>
                  <div className="ops-kpi-card kpi-pink">
                    <span className="ops-kpi-label">Rate-Limit Hits</span>
                    <span className="ops-kpi-val">{securityData.summary?.RATE_LIMIT_HIT || 0}</span>
                    <span className="ops-kpi-sub">429 Throttled Requests</span>
                  </div>
                  <div className="ops-kpi-card kpi-critical">
                    <span className="ops-kpi-label">Denied Admin Requests</span>
                    <span className="ops-kpi-val">{securityData.summary?.DENIED_ADMIN_ACCESS || 0}</span>
                    <span className="ops-kpi-sub">403 Forbidden Attempts</span>
                  </div>
                </div>

                {securityData.events?.length === 0 ? (
                  <div className="ops-empty-card">No security events have been recorded yet.</div>
                ) : (
                  <div className="ops-table-wrap">
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>Timestamp</th>
                          <th>Event Type</th>
                          <th>Actor / Email</th>
                          <th>Endpoint</th>
                          <th>Details</th>
                        </tr>
                      </thead>
                      <tbody>
                        {securityData.events.map((ev) => (
                          <tr key={ev._id}>
                            <td>{new Date(ev.createdAt).toLocaleString()}</td>
                            <td><span className="audit-action-tag action-suspend_user">{ev.eventType}</span></td>
                            <td>{ev.actorEmail || 'Anonymous / Guest'}</td>
                            <td><code>{ev.endpoint || '—'}</code></td>
                            <td className="audit-details-cell">{ev.details ? JSON.stringify(ev.details) : '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            ) : null}
          </div>
        )}

        {/* 7. AUDIT TRAIL */}
        {activeSection === 'audit' && (
          <div className="ops-section-body">
            <form
              className="ops-filter-bar"
              onSubmit={(e) => { e.preventDefault(); loadAuditLogs(1); }}
            >
              <select className="ops-select" value={auditActionFilter} onChange={(e) => setAuditActionFilter(e.target.value)}>
                <option value="">All Actions</option>
                <option value="VIEW_USERS_LIST">VIEW_USERS_LIST</option>
                <option value="VIEW_USER_SCANS">VIEW_USER_SCANS</option>
                <option value="SUSPEND_USER">SUSPEND_USER</option>
                <option value="REACTIVATE_USER">REACTIVATE_USER</option>
                <option value="SYSTEM_SEED_ADMIN">SYSTEM_SEED_ADMIN</option>
              </select>
              <input
                type="search"
                className="ops-input"
                placeholder="Filter by target email…"
                value={auditTargetFilter}
                onChange={(e) => setAuditTargetFilter(e.target.value)}
              />
              <input type="date" className="ops-input ops-input-date" value={auditFrom} onChange={(e) => setAuditFrom(e.target.value)} aria-label="From date" />
              <input type="date" className="ops-input ops-input-date" value={auditTo} onChange={(e) => setAuditTo(e.target.value)} aria-label="To date" />
              <button type="submit" className="ops-btn-primary">Filter</button>
            </form>

            {isLoading && auditLogs.length === 0 ? (
              <div className="ops-loading">Loading audit trail…</div>
            ) : auditLogs.length === 0 ? (
              <div className="ops-empty-card">No audit log records match the current filter.</div>
            ) : (
              <div className="ops-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Timestamp</th>
                      <th>Action</th>
                      <th>Administrator</th>
                      <th>Target User</th>
                      <th>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {auditLogs.map((log) => (
                      <tr key={log._id || log.id}>
                        <td>{new Date(log.createdAt).toLocaleString()}</td>
                        <td>
                          <span className={`audit-action-tag action-${(log.action || '').toLowerCase()}`}>{log.action}</span>
                        </td>
                        <td>{log.adminEmail}</td>
                        <td>{log.targetUserEmail || '—'}</td>
                        <td className="audit-details-cell">{log.details ? JSON.stringify(log.details) : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {auditPagination.totalPages > 1 && (
              <div className="admin-pagination">
                <button type="button" className="pagination-btn" disabled={auditPagination.page <= 1} onClick={() => loadAuditLogs(auditPagination.page - 1)}>
                  ← Prev
                </button>
                <span>Page {auditPagination.page} of {auditPagination.totalPages}</span>
                <button type="button" className="pagination-btn" disabled={auditPagination.page >= auditPagination.totalPages} onClick={() => loadAuditLogs(auditPagination.page + 1)}>
                  Next →
                </button>
              </div>
            )}
          </div>
        )}

        {/* SCAM REPORTS REVIEW */}
        {activeSection === 'reports' && (
          <div className="ops-section-body">
            <div className="ops-filter-bar">
              <select
                className="ops-select"
                value={reportStatusFilter}
                onChange={(e) => {
                  setReportStatusFilter(e.target.value);
                  loadAdminReports(e.target.value);
                }}
              >
                <option value="">All Report Statuses</option>
                <option value="SUBMITTED">Submitted</option>
                <option value="UNDER_REVIEW">Under Review</option>
                <option value="VERIFIED">Verified</option>
                <option value="DISMISSED">Dismissed</option>
              </select>
              <button type="button" className="ops-btn-primary" onClick={() => loadAdminReports()}>Refresh</button>
            </div>

            {isLoading && adminReports.length === 0 ? (
              <div className="ops-loading">Loading citizen scam reports…</div>
            ) : adminReports.length === 0 ? (
              <div className="ops-empty-card">No citizen scam reports match the selected filter.</div>
            ) : (
              <div className="ops-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Category</th>
                      <th>Reporter</th>
                      <th>Suspicious Content</th>
                      <th>Status</th>
                      <th>Submitted</th>
                      <th style={{ textAlign: 'right' }}>Update Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {adminReports.map((r) => (
                      <tr key={r.id}>
                        <td><span className="history-type-tag">{r.category}</span></td>
                        <td>{r.reporterEmail}</td>
                        <td className="ops-payload-cell">
                          {r.suspiciousContent?.slice(0, 68)}{r.suspiciousContent?.length > 68 ? '…' : ''}
                          <div className="ops-rule-desc">{r.description?.slice(0, 80)}</div>
                        </td>
                        <td>
                          <span className={`table-role-tag ${r.status === 'VERIFIED' ? 'tag-admin' : 'tag-user'}`}>
                            {r.status}
                          </span>
                        </td>
                        <td>{new Date(r.createdAt).toLocaleDateString()}</td>
                        <td style={{ textAlign: 'right' }}>
                          <div className="table-actions-group">
                            <button type="button" className="table-btn-inspect" onClick={() => handleUpdateReportStatus(r.id, 'UNDER_REVIEW')}>
                              Review
                            </button>
                            <button type="button" className="table-btn-status btn-activate" onClick={() => handleUpdateReportStatus(r.id, 'VERIFIED')}>
                              Verify
                            </button>
                            <button type="button" className="table-btn-status btn-suspend" onClick={() => handleUpdateReportStatus(r.id, 'DISMISSED')}>
                              Dismiss
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* 8. SYSTEM HEALTH */}
        {activeSection === 'health' && (
          <div className="ops-section-body">
            {isLoading && !systemHealth ? (
              <div className="ops-loading">Checking service health…</div>
            ) : systemHealth ? (
              <>
                <div className="ops-kpi-grid">
                  <div className="ops-kpi-card kpi-mint">
                    <span className="ops-kpi-label">API Status</span>
                    <span className="ops-kpi-val">{systemHealth.status.toUpperCase()}</span>
                    <span className="ops-kpi-sub">Env: {systemHealth.environment} • Node {systemHealth.nodeVersion}</span>
                  </div>
                  <div className="ops-kpi-card kpi-lime">
                    <span className="ops-kpi-label">Process Uptime</span>
                    <span className="ops-kpi-val">{formatUptime(systemHealth.uptimeSeconds)}</span>
                    <span className="ops-kpi-sub">Since last container start</span>
                  </div>
                  <div className="ops-kpi-card kpi-orange">
                    <span className="ops-kpi-label">Memory (RSS / Heap)</span>
                    <span className="ops-kpi-val">{systemHealth.memoryMb?.rss} MB</span>
                    <span className="ops-kpi-sub">Heap: {systemHealth.memoryMb?.heapUsed} / {systemHealth.memoryMb?.heapTotal} MB</span>
                  </div>
                  <div className="ops-kpi-card kpi-pink">
                    <span className="ops-kpi-label">MongoDB Status</span>
                    <span className="ops-kpi-val">{systemHealth.database?.connected ? 'CONNECTED' : 'OFFLINE'}</span>
                    <span className="ops-kpi-sub">State: {systemHealth.database?.state}</span>
                  </div>
                </div>

                <div className="ops-two-col">
                  <div className="ops-card">
                    <h3 className="ops-card-title">Database Collection Counts</h3>
                    {systemHealth.database?.collections ? (
                      <ul className="ops-event-list">
                        {Object.entries(systemHealth.database.collections).map(([name, count]) => (
                          <li key={name} className="ops-event-row">
                            <span className="ops-event-target"><code>{name}</code></span>
                            <strong className="ops-count-pill">{count}</strong>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="ops-empty-text">Database unavailable in current runtime.</p>
                    )}
                  </div>

                  <div className="ops-card">
                    <h3 className="ops-card-title">External Host Metrics</h3>
                    <ul className="ops-event-list">
                      <li className="ops-event-row">
                        <span className="ops-event-target">Render Host CPU / Bandwidth</span>
                        <span className="ops-unavailable-tag">Unavailable via API</span>
                      </li>
                      <li className="ops-event-row">
                        <span className="ops-event-target">Vercel Edge Analytics</span>
                        <span className="ops-unavailable-tag">Unavailable via API</span>
                      </li>
                    </ul>
                  </div>
                </div>
              </>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
