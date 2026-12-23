/**
 * TRAPSHIELD Scam Report Model
 *
 * Stores citizen-submitted scam reports scoped strictly by `userId`.
 * Citizens can only read their own reports; Admins can review and update status.
 */

import mongoose from 'mongoose';

export const SCAM_CATEGORIES = [
  'PHISHING',
  'FAKE_JOB',
  'UPI_FRAUD',
  'SHOPPING_SCAM',
  'IMPERSONATION',
  'INVESTMENT_SCAM',
  'OTHER',
];

export const REPORT_STATUSES = [
  'SUBMITTED',
  'UNDER_REVIEW',
  'VERIFIED',
  'DISMISSED',
];

const scamReportSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    category: {
      type: String,
      required: true,
      enum: SCAM_CATEGORIES,
      index: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    suspiciousContent: {
      type: String,
      required: true,
      trim: true,
      maxlength: 4000,
    },
    supportingEvidence: {
      type: String,
      default: '',
      trim: true,
      maxlength: 2000,
    },
    status: {
      type: String,
      enum: REPORT_STATUSES,
      default: 'SUBMITTED',
      index: true,
    },
    adminNotes: {
      type: String,
      default: '',
      trim: true,
      maxlength: 1000,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

scamReportSchema.index({ userId: 1, createdAt: -1 });

export const ScamReport = mongoose.model('ScamReport', scamReportSchema);
