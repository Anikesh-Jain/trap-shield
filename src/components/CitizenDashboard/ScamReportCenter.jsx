import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';

const CATEGORIES = [
  { value: 'PHISHING', label: 'Phishing (SMS / Email / Link)' },
  { value: 'FAKE_JOB', label: 'Fake Job / Internship Offer' },
  { value: 'UPI_FRAUD', label: 'UPI / QR Payment Fraud' },
  { value: 'SHOPPING_SCAM', label: 'Fake Shopping Website' },
  { value: 'IMPERSONATION', label: 'Bank / Police / Govt Impersonation' },
  { value: 'INVESTMENT_SCAM', label: 'Investment / Task Scam' },
  { value: 'OTHER', label: 'Other Online Scam' },
];

export function ScamReportCenter({ initialCategory = 'PHISHING', initialContent = '', onOpenAuth }) {
  const { isAuthenticated } = useAuth();
  const [category, setCategory] = useState(initialCategory);
  const [description, setDescription] = useState('');
  const [suspiciousContent, setSuspiciousContent] = useState(initialContent);
  const [supportingEvidence, setSupportingEvidence] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');

  const [reports, setReports] = useState([]);
  const [isLoadingReports, setIsLoadingReports] = useState(false);
  const [reportsError, setReportsError] = useState('');

  useEffect(() => {
    if (initialCategory) setCategory(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    if (initialContent) setSuspiciousContent(initialContent);
  }, [initialContent]);

  const fetchMyReports = useCallback(async () => {
    if (!isAuthenticated) return;
    setIsLoadingReports(true);
    setReportsError('');
    try {
      const res = await api.reports.getMine({ page: 1, limit: 20 });
      setReports(res?.data?.reports || []);
    } catch (err) {
      setReportsError(err.message || 'Could not load your submitted reports.');
    } finally {
      setIsLoadingReports(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    fetchMyReports();
  }, [fetchMyReports]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitSuccess('');

    if (!isAuthenticated) {
      onOpenAuth('login');
      return;
    }

    if (description.trim().length < 10) {
      setSubmitError('Please describe what happened (at least 10 characters).');
      return;
    }

    if (suspiciousContent.trim().length < 3) {
      setSubmitError('Please provide the suspicious message, URL, or offer details.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await api.reports.submit({
        category,
        description: description.trim(),
        suspiciousContent: suspiciousContent.trim(),
        supportingEvidence: supportingEvidence.trim(),
      });
      if (res?.data?.report) {
        setReports((prev) => [res.data.report, ...prev]);
      }
      setDescription('');
      setSuspiciousContent('');
      setSupportingEvidence('');
      setSubmitSuccess('Report submitted securely. Authorized reviewers can now inspect it and update its status.');
    } catch (err) {
      setSubmitError(err.message || 'Failed to submit scam report.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="cit-section-stack">
      <div className="cit-two-col">
        {/* Submit Report Form */}
        <div className="cit-panel">
          <h2 className="cit-panel-title">Report a Scam</h2>
          <p className="cit-panel-sub">
            Submit suspicious messages, URLs, or fraud attempts for review. Your reports remain private to you and authorized administrators.
          </p>

          {!isAuthenticated && (
            <div className="cit-auth-callout">
              <span>Sign in to submit scam reports and track their review status.</span>
              <button type="button" className="cit-btn-primary-sm" onClick={() => onOpenAuth('login')}>
                Sign In
              </button>
            </div>
          )}

          {submitError && <div className="cit-banner cit-banner-error" role="alert">⚠ {submitError}</div>}
          {submitSuccess && <div className="cit-banner cit-banner-success" role="status">✓ {submitSuccess}</div>}

          <form className="cit-report-form" onSubmit={handleSubmit}>
            <div className="cit-field">
              <label className="cit-label" htmlFor="report-category">Scam Category</label>
              <select
                id="report-category"
                className="cit-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                disabled={isSubmitting}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>

            <div className="cit-field">
              <label className="cit-label" htmlFor="report-content">Suspicious Content or URL</label>
              <textarea
                id="report-content"
                className="cit-textarea"
                rows={3}
                placeholder="Paste the suspicious URL, SMS, email, or job pitch…"
                value={suspiciousContent}
                onChange={(e) => setSuspiciousContent(e.target.value)}
                disabled={isSubmitting}
              />
            </div>

            <div className="cit-field">
              <label className="cit-label" htmlFor="report-desc">Incident Description</label>
              <textarea
                id="report-desc"
                className="cit-textarea"
                rows={3}
                placeholder="Explain how you received this and what the sender asked you to do…"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={isSubmitting}
              />
            </div>

            <div className="cit-field">
              <label className="cit-label" htmlFor="report-evidence">Supporting Evidence (Optional)</label>
              <input
                id="report-evidence"
                type="text"
                className="cit-input"
                placeholder="Sender phone/handle, transaction reference, or extra context…"
                value={supportingEvidence}
                onChange={(e) => setSupportingEvidence(e.target.value)}
                disabled={isSubmitting}
              />
            </div>

            <button type="submit" className="cit-btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Submitting Report…' : isAuthenticated ? 'Submit Scam Report' : 'Sign In to Submit'}
            </button>
          </form>
        </div>

        {/* Personal Report Status Tracker */}
        <div className="cit-panel">
          <div className="cit-panel-head">
            <div>
              <h2 className="cit-panel-title">My Submitted Reports</h2>
              <p className="cit-panel-sub">Track review status of your personal submissions</p>
            </div>
            {isAuthenticated && (
              <button type="button" className="cit-btn-outline" onClick={fetchMyReports}>
                ↻ Refresh
              </button>
            )}
          </div>

          {!isAuthenticated ? (
            <div className="cit-empty-card">
              <p>Sign in to view your submitted scam reports and status updates.</p>
            </div>
          ) : isLoadingReports ? (
            <div className="cit-empty-card">
              <p>Loading your reports…</p>
            </div>
          ) : reportsError ? (
            <div className="cit-banner cit-banner-error">{reportsError}</div>
          ) : reports.length === 0 ? (
            <div className="cit-empty-card">
              <p>You have not submitted any scam reports yet.</p>
            </div>
          ) : (
            <div className="cit-reports-list">
              {reports.map((r) => (
                <div key={r.id} className="cit-report-item">
                  <div className="cit-report-item-top">
                    <span className="cit-topic-badge">{r.category.replace(/_/g, ' ')}</span>
                    <span className={`cit-status-pill status-${r.status.toLowerCase()}`}>
                      {r.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <p className="cit-report-desc">{r.description}</p>
                  <pre className="cit-report-snippet">{r.suspiciousContent}</pre>
                  {r.adminNotes && (
                    <div className="cit-admin-note">
                      <strong>Reviewer Note:</strong> {r.adminNotes}
                    </div>
                  )}
                  <span className="cit-report-date">
                    Submitted {new Date(r.createdAt).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
