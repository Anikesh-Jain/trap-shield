import React, { useState, useMemo } from 'react';
import { ANALYSIS_TYPES } from '../../detection/types.js';

const SCAM_TOPICS = [
  {
    id: 'phishing',
    title: 'Phishing Messages & Links',
    badge: 'PHISHING',
    scannerType: ANALYSIS_TYPES.MESSAGE,
    summary: 'Urgent SMS, WhatsApp, or email alerts pretending to be your bank, courier, or tax authority to steal logins or OTPs.',
    warningSigns: [
      'Threats of account suspension, legal arrest, or KYC expiration within 24 hours.',
      'Shortened links (bit.ly) or lookalike domains (e.g. paypal.com.verify.xyz).',
      'Requests to share an OTP, PIN, or password to "cancel" a transaction.',
    ],
    prevention: [
      'Never tap links in urgent alerts; open your bank’s official app directly.',
      'Check the root domain before entering any credentials.',
    ],
  },
  {
    id: 'fake-jobs',
    title: 'Fake Job & Internship Scams',
    badge: 'FAKE_JOB',
    scannerType: ANALYSIS_TYPES.JOB_OFFER,
    summary: 'Fraudulent recruitment pitches offering high pay for minimal work, or demanding upfront deposits for laptops or training.',
    warningSigns: [
      'Instant selection without an interview or screening call.',
      'Upfront payment for "laptop insurance", registration, or background checks.',
      'Recruiters using free Gmail/Yahoo addresses or moving chat to Telegram/WhatsApp.',
    ],
    prevention: [
      'Legitimate employers never ask candidates to pay for equipment or onboarding.',
      'Verify openings on the company’s official careers page.',
    ],
  },
  {
    id: 'upi-fraud',
    title: 'UPI & QR Code Payment Fraud',
    badge: 'UPI_FRAUD',
    scannerType: ANALYSIS_TYPES.MESSAGE,
    summary: 'Scammers sending "Collect" requests or QR codes claiming you need to scan or enter your UPI PIN to receive a refund or prize.',
    warningSigns: [
      'Claiming you must enter your UPI PIN or scan a QR code to receive money.',
      'Fake customer care numbers found via unverified search ads.',
      'Screen-sharing app requests (AnyDesk, TeamViewer) for "KYC verification".',
    ],
    prevention: [
      'You NEVER need a UPI PIN or QR scan to receive funds—PIN is only for sending money.',
      'Decline unknown collect requests immediately.',
    ],
  },
  {
    id: 'shopping',
    title: 'Fake Online Shopping Deals',
    badge: 'SHOPPING_SCAM',
    scannerType: ANALYSIS_TYPES.URL,
    summary: 'Clone storefronts advertising luxury electronics or branded goods at 80–90% off with no cash-on-delivery or return policy.',
    warningSigns: [
      'Unrealistic flash-sale prices on newly registered `.xyz` or `.top` domains.',
      'Only accepting direct bank transfers, gift cards, or unverified wallet links.',
      'Missing business address, GST/tax ID, or verifiable customer support.',
    ],
    prevention: [
      'Inspect unfamiliar store URLs before checkout.',
      'Use credit cards or trusted marketplaces with buyer protection.',
    ],
  },
  {
    id: 'impersonation',
    title: 'Authority & Executive Impersonation',
    badge: 'IMPERSONATION',
    scannerType: ANALYSIS_TYPES.MESSAGE,
    summary: 'Attackers posing as police, customs officers, IT support, or your company CEO demanding secrecy and immediate transfers.',
    warningSigns: [
      'Claims of a "digital arrest" warrant or parcel seized with illegal items.',
      'Pressure to stay on a video call and not tell family or colleagues.',
      'Requests for gift cards, crypto, or wire transfers to "clear" a case.',
    ],
    prevention: [
      'Law enforcement never conducts arrests or settles fines over video calls or UPI.',
      'Hang up and verify independently through official government or company numbers.',
    ],
  },
  {
    id: 'investment',
    title: 'Task & Crypto Investment Scams',
    badge: 'INVESTMENT_SCAM',
    scannerType: ANALYSIS_TYPES.JOB_OFFER,
    summary: 'Pig-butchering or prepaid task schemes promising guaranteed daily returns for liking videos or trading on fake platforms.',
    warningSigns: [
      'Small initial payouts to build trust, followed by larger "VIP tier" deposits.',
      'Guaranteed 5–20% daily returns with zero risk.',
      'Withdrawal blocked unless you pay a "tax" or "unlock fee".',
    ],
    prevention: [
      'Never deposit money into a platform to unlock earnings or salary.',
      'Verify investment advisors with official financial regulators.',
    ],
  },
];

export function AwarenessHub({ onOpenScanner, onReportScam }) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SCAM_TOPICS.filter((topic) => {
      if (selectedCategory !== 'ALL' && topic.badge !== selectedCategory) return false;
      if (!q) return true;
      return (
        topic.title.toLowerCase().includes(q) ||
        topic.summary.toLowerCase().includes(q) ||
        topic.warningSigns.some((w) => w.toLowerCase().includes(q)) ||
        topic.prevention.some((p) => p.toLowerCase().includes(q))
      );
    });
  }, [query, selectedCategory]);

  return (
    <div className="cit-section-stack">
      <div className="cit-panel">
        <div className="cit-panel-head">
          <div>
            <h2 className="cit-panel-title">Scam Awareness Hub</h2>
            <p className="cit-panel-sub">
              Search real-world fraud patterns, red flags, and actionable prevention guidance.
            </p>
          </div>
        </div>

        <div className="cit-filter-row">
          <input
            type="search"
            className="cit-input"
            placeholder="Search scams, warning signs, UPI, OTP, Telegram…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search scam awareness topics"
          />
          <select
            className="cit-select"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Filter by scam category"
          >
            <option value="ALL">All Categories</option>
            <option value="PHISHING">Phishing</option>
            <option value="FAKE_JOB">Fake Jobs</option>
            <option value="UPI_FRAUD">UPI Fraud</option>
            <option value="SHOPPING_SCAM">Shopping Scams</option>
            <option value="IMPERSONATION">Impersonation</option>
            <option value="INVESTMENT_SCAM">Investment Scams</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="cit-empty-card">
          <p>No educational guides matched "{query}". Try searching for "OTP", "UPI", or "job".</p>
        </div>
      ) : (
        <div className="cit-awareness-grid">
          {filtered.map((topic) => (
            <article key={topic.id} className="cit-awareness-card">
              <div className="cit-awareness-top">
                <span className="cit-topic-badge">{topic.badge.replace(/_/g, ' ')}</span>
                <h3 className="cit-awareness-title">{topic.title}</h3>
                <p className="cit-awareness-summary">{topic.summary}</p>
              </div>

              <div className="cit-awareness-lists">
                <div>
                  <h4 className="cit-list-label">Warning Signs</h4>
                  <ul className="cit-bullet-list">
                    {topic.warningSigns.map((sign, i) => (
                      <li key={i}>{sign}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="cit-list-label">How to Stay Safe</h4>
                  <ul className="cit-bullet-list cit-safe-list">
                    {topic.prevention.map((tip, i) => (
                      <li key={i}>{tip}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="cit-awareness-actions">
                <button
                  type="button"
                  className="cit-btn-outline"
                  onClick={() => onOpenScanner(topic.scannerType)}
                >
                  Test in Scanner
                </button>
                <button
                  type="button"
                  className="cit-btn-primary-sm"
                  onClick={() => onReportScam(topic.badge)}
                >
                  Report Similar Scam
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
