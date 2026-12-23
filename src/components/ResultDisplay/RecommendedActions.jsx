import React, { useState, useMemo } from 'react';
import './RecommendedActions.css';

const CONTEXTUAL_GUIDES = [
  {
    key: 'links',
    match: /url|link|domain|subdomain|ip|homoglyph|punycode|redirect|download|executable/i,
    title: 'Suspicious Link & Download Guidance',
    advice: 'Do not open shortened or lookalike URLs on your primary device. Verify the organization by typing its official domain manually in a fresh browser tab.',
  },
  {
    key: 'impersonation',
    match: /brand|impersonat|authority|tax|police|bank|delivery|hr|gmail|free.*email/i,
    title: 'Impersonation & Spoofing Defense',
    advice: 'Government agencies, banks, and legitimate HR teams never demand urgent action via personal messaging apps or free webmail. Contact the organization using its official helpline.',
  },
  {
    key: 'payment',
    match: /fee|deposit|payment|upi|money|lottery|prize|crypto|refund|salary|advance/i,
    title: 'Payment & Upfront Fee Protection',
    advice: 'Never pay a registration fee, laptop deposit, or verification transfer to receive a job or prize. Never scan an unknown QR code or enter your UPI PIN to "receive" money.',
  },
  {
    key: 'credential',
    match: /otp|password|pin|credential|login|kyc|bank.*detail|aadhaar|pan|ssn/i,
    title: 'Credential & OTP Theft Prevention',
    advice: 'Never share one-time passcodes (OTP), CVV, or banking passwords. If an alert claims your account is suspended, check directly inside the official mobile app.',
  },
];

const RECOVERY_STEPS = [
  'If you entered a password or OTP: Change your password immediately from the official site/app and enable hardware or app-based 2FA.',
  'If you sent money or shared UPI/card details: Call your bank’s fraud helpline immediately to freeze the card/account and file a dispute.',
  'If you downloaded a file or APK: Disconnect the device from Wi-Fi/mobile data, uninstall the app, and run a full security scan.',
  'Preserve screenshots, sender numbers, and URLs, then submit a report via the Report a Scam section and your national cybercrime portal.',
];

export function RecommendedActions({ actions = [], riskLevel, indicators = [] }) {
  const [showRecovery, setShowRecovery] = useState(
    riskLevel === 'CRITICAL' || riskLevel === 'HIGH'
  );

  const matchedGuides = useMemo(() => {
    if (!indicators || indicators.length === 0) return [];
    const blob = indicators
      .map((ind) => `${ind.id || ''} ${ind.category || ''} ${ind.title || ''} ${ind.description || ''}`)
      .join(' ');
    return CONTEXTUAL_GUIDES.filter((g) => g.match.test(blob));
  }, [indicators]);

  if ((!actions || actions.length === 0) && matchedGuides.length === 0) return null;

  return (
    <div className="recommended-actions-card">
      <div className="actions-header">
        <div className="actions-header-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
        </div>
        <div>
          <h3 className="actions-title">Safe Action Guide</h3>
          <p className="actions-subtitle">Contextual defensive steps based on detected threat indicators</p>
        </div>
      </div>

      {actions.length > 0 && (
        <ol className="actions-checklist">
          {actions.map((action, idx) => (
            <li key={idx} className="action-item">
              <span className="action-step-num" aria-hidden="true">{idx + 1}</span>
              <span className="action-text">{action}</span>
            </li>
          ))}
        </ol>
      )}

      {matchedGuides.length > 0 && (
        <div className="contextual-guides-grid">
          {matchedGuides.map((g) => (
            <div key={g.key} className="contextual-guide-tile">
              <h4 className="contextual-guide-title">{g.title}</h4>
              <p className="contextual-guide-text">{g.advice}</p>
            </div>
          ))}
        </div>
      )}

      <div className="recovery-guide-box">
        <button
          type="button"
          className="recovery-toggle-btn"
          onClick={() => setShowRecovery((s) => !s)}
          aria-expanded={showRecovery}
        >
          <span>Already Clicked, Replied, or Paid? View Containment Steps</span>
          <span aria-hidden="true">{showRecovery ? '▲' : '▼'}</span>
        </button>

        {showRecovery && (
          <ul className="recovery-steps-list">
            {RECOVERY_STEPS.map((step, i) => (
              <li key={i} className="recovery-step-item">
                <span className="recovery-bullet" aria-hidden="true">!</span>
                <span>{step}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
