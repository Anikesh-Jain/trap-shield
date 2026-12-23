/**
 * TRAPSHIELD Security Event Model
 *
 * Records non-sensitive security telemetry for the Owner Operations Portal:
 * - FAILED_LOGIN (email attempted, IP, timestamp — never passwords)
 * - RATE_LIMIT_HIT (path, error code, IP, timestamp)
 * - DENIED_ADMIN_ACCESS (user email/role, path, IP, timestamp)
 *
 * Automatically expires after 30 days via MongoDB TTL index.
 */

import mongoose from 'mongoose';
import { getDatabaseState } from '../config/db.js';

const securityEventSchema = new mongoose.Schema(
  {
    eventType: {
      type: String,
      required: true,
      enum: ['FAILED_LOGIN', 'RATE_LIMIT_HIT', 'DENIED_ADMIN_ACCESS'],
      index: true,
    },
    actorEmail: {
      type: String,
      default: null,
      index: true,
    },
    endpoint: {
      type: String,
      default: null,
    },
    ipAddress: {
      type: String,
      default: null,
    },
    details: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    versionKey: false,
  }
);

securityEventSchema.index({ createdAt: -1 });
securityEventSchema.index({ createdAt: 1 }, { expireAfterSeconds: 30 * 24 * 60 * 60 });

export const SecurityEvent = mongoose.model('SecurityEvent', securityEventSchema);

/**
 * Safely persists a security event without blocking or throwing on degraded DB states.
 */
export function recordSecurityEvent({ eventType, actorEmail = null, endpoint = null, ipAddress = null, details = {} }) {
  const { isConnected } = getDatabaseState();
  if (!isConnected) return;

  SecurityEvent.create({
    eventType,
    actorEmail,
    endpoint,
    ipAddress,
    details,
  }).catch(() => {
    // Non-blocking telemetry
  });
}
