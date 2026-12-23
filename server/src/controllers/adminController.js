/**
 * TRAPSHIELD Admin Controller
 *
 * SERVER-SIDE AUTHORIZATION:
 * Accessible ONLY by users with role: 'admin'.
 * All sensitive administrative operations are recorded in AdminAuditLog.
 */

import { User } from '../models/User.js';
import { Scan } from '../models/Scan.js';
import { ScanAudit } from '../models/ScanAudit.js';
import { AdminAuditLog } from '../models/AdminAuditLog.js';
import { SecurityEvent } from '../models/SecurityEvent.js';
import { ScamReport, REPORT_STATUSES } from '../models/ScamReport.js';
import { getDatabaseState } from '../config/db.js';
import { env } from '../config/env.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';
import mongoose from 'mongoose';

function escapeRegex(str) {
  return String(str).slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildDateFilter(from, to) {
  const filter = {};
  if (from) {
    const d = new Date(from);
    if (!Number.isNaN(d.getTime())) filter.$gte = d;
  }
  if (to) {
    const d = new Date(to);
    if (!Number.isNaN(d.getTime())) {
      d.setHours(23, 59, 59, 999);
      filter.$lte = d;
    }
  }
  return Object.keys(filter).length > 0 ? filter : null;
}

/**
 * Aggregates scan counts across all detection engine risk levels
 * (`LOW_INCONCLUSIVE`, `ELEVATED`, `HIGH`, `CRITICAL`) plus legacy `LOW`/`MEDIUM` labels.
 */
export function buildRiskDistribution(aggregationRows = []) {
  const riskLevels = {
    LOW_INCONCLUSIVE: 0,
    LOW: 0,
    ELEVATED: 0,
    MEDIUM: 0,
    HIGH: 0,
    CRITICAL: 0,
  };

  for (const item of aggregationRows) {
    if (item?._id && riskLevels[item._id] !== undefined) {
      riskLevels[item._id] += Number(item.count) || 0;
    }
  }

  return riskLevels;
}

export async function listUsers(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const query = {};
    if (req.query.search && String(req.query.search).trim()) {
      query.email = { $regex: escapeRegex(String(req.query.search).trim()), $options: 'i' };
    }
    if (req.query.status === 'active') query.isActive = true;
    if (req.query.status === 'suspended') query.isActive = false;

    const [users, totalCount] = await Promise.all([
      User.find(query)
        .select('-passwordHash')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(query),
    ]);

    const userIds = users.map(u => u._id);
    const scanCounts = await Scan.aggregate([
      { $match: { userId: { $in: userIds } } },
      { $group: { _id: '$userId', count: { $sum: 1 } } },
    ]);

    const countMap = new Map(scanCounts.map(item => [item._id.toString(), item.count]));

    const formattedUsers = users.map(u => ({
      id: u._id.toString(),
      email: u.email,
      role: u.role,
      isActive: u.isActive,
      lastLoginAt: u.lastLoginAt,
      createdAt: u.createdAt,
      totalScans: countMap.get(u._id.toString()) || 0,
    }));

    await AdminAuditLog.create({
      adminId: req.user._id,
      adminEmail: req.user.email,
      action: 'VIEW_USERS_LIST',
      details: { page, limit, totalUsersFound: totalCount },
      ipAddress: req.ip,
    });

    return successResponse(
      res,
      {
        users: formattedUsers,
        pagination: {
          page,
          limit,
          total: totalCount,
          totalPages: Math.ceil(totalCount / limit) || 1,
        },
      },
      'User accounts retrieved successfully'
    );
  } catch (err) {
    return next(err);
  }
}

export async function getUserScans(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 'User not found', 404, 'USER_NOT_FOUND');
    }

    const targetUser = await User.findById(id).select('-passwordHash').lean();
    if (!targetUser) {
      return errorResponse(res, 'User not found', 404, 'USER_NOT_FOUND');
    }

    const scans = await Scan.find({ userId: targetUser._id })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    const formattedScans = scans.map(s => ({
      id: s._id.toString(),
      analysisType: s.analysisType,
      submittedContent: s.submittedContent,
      riskScore: s.riskScore,
      riskClassification: s.riskClassification,
      detectedIndicators: s.detectedIndicators,
      evidence: s.evidence,
      explanations: s.explanations,
      recommendedActions: s.recommendedActions,
      createdAt: s.createdAt,
    }));

    await AdminAuditLog.create({
      adminId: req.user._id,
      adminEmail: req.user.email,
      action: 'VIEW_USER_SCANS',
      targetUserId: targetUser._id,
      targetUserEmail: targetUser.email,
      details: { scansRetrieved: scans.length },
      ipAddress: req.ip,
    });

    return successResponse(
      res,
      {
        user: {
          id: targetUser._id.toString(),
          email: targetUser.email,
          role: targetUser.role,
          isActive: targetUser.isActive,
          createdAt: targetUser.createdAt,
        },
        scans: formattedScans,
      },
      'User scans retrieved successfully'
    );
  } catch (err) {
    return next(err);
  }
}

export async function updateUserStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { isActive } = req.body || {};

    if (typeof isActive !== 'boolean') {
      return errorResponse(res, 'Field "isActive" must be a boolean', 400, 'INVALID_STATUS');
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 'User not found', 404, 'USER_NOT_FOUND');
    }

    if (id === req.user._id.toString()) {
      return errorResponse(res, 'Administrators cannot modify their own active status', 400, 'CANNOT_SUSPEND_SELF');
    }

    const targetUser = await User.findById(id);
    if (!targetUser) {
      return errorResponse(res, 'User not found', 404, 'USER_NOT_FOUND');
    }

    targetUser.isActive = isActive;
    if (!isActive) {
      targetUser.tokenVersion = (targetUser.tokenVersion || 0) + 1;
    }

    await targetUser.save();

    const action = isActive ? 'REACTIVATE_USER' : 'SUSPEND_USER';

    await AdminAuditLog.create({
      adminId: req.user._id,
      adminEmail: req.user.email,
      action,
      targetUserId: targetUser._id,
      targetUserEmail: targetUser.email,
      details: { previousStatus: !isActive, newStatus: isActive },
      ipAddress: req.ip,
    });

    return successResponse(
      res,
      { user: targetUser.toSafeJSON() },
      `User account ${isActive ? 'reactivated' : 'suspended'} successfully`
    );
  } catch (err) {
    return next(err);
  }
}

export async function getPlatformStats(req, res, next) {
  try {
    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 13);
    fourteenDaysAgo.setHours(0, 0, 0, 0);

    const [
      totalUsers,
      activeUsers,
      suspendedUsers,
      totalRegisteredScans,
      guestScanAudits,
      riskDistribution,
      registeredDaily,
      guestDaily,
      recentEvents,
      guestByType,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ isActive: true }),
      User.countDocuments({ isActive: false }),
      Scan.countDocuments(),
      ScanAudit.countDocuments({ isGuest: true }),
      Scan.aggregate([{ $group: { _id: '$riskClassification.level', count: { $sum: 1 } } }]),
      Scan.aggregate([
        { $match: { createdAt: { $gte: fourteenDaysAgo } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      ScanAudit.aggregate([
        { $match: { isGuest: true, createdAt: { $gte: fourteenDaysAgo } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      AdminAuditLog.find().sort({ createdAt: -1 }).limit(8).lean(),
      ScanAudit.aggregate([
        { $match: { isGuest: true } },
        { $group: { _id: '$analysisType', count: { $sum: 1 } } },
      ]),
    ]);

    const riskLevels = buildRiskDistribution(riskDistribution);

    // Build 14-day timeline merging registered & guest scan counts
    const regMap = new Map(registeredDaily.map(r => [r._id, r.count]));
    const guestMap = new Map(guestDaily.map(g => [g._id, g.count]));
    const activityOverTime = [];
    for (let i = 0; i < 14; i++) {
      const d = new Date(fourteenDaysAgo);
      d.setDate(d.getDate() + i);
      const key = d.toISOString().slice(0, 10);
      activityOverTime.push({
        date: key,
        registered: regMap.get(key) || 0,
        guest: guestMap.get(key) || 0,
        total: (regMap.get(key) || 0) + (guestMap.get(key) || 0),
      });
    }

    return successResponse(
      res,
      {
        users: {
          total: totalUsers,
          active: activeUsers,
          suspended: suspendedUsers,
        },
        scans: {
          totalSavedRegisteredScans: totalRegisteredScans,
          totalGuestScansLogged: guestScanAudits,
          riskDistribution: riskLevels,
          activityOverTime,
          guestByType: Object.fromEntries(guestByType.map(g => [g._id, g.count])),
        },
        recentEvents,
      },
      'Platform statistics retrieved successfully'
    );
  } catch (err) {
    return next(err);
  }
}

export async function listAllScans(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 15));
    const skip = (page - 1) * limit;

    const query = {};
    if (req.query.type && ['MESSAGE', 'URL', 'JOB_OFFER'].includes(req.query.type)) {
      query.analysisType = req.query.type;
    }
    if (req.query.riskLevel && req.query.riskLevel !== 'ALL') {
      query['riskClassification.level'] = req.query.riskLevel;
    }
    if (req.query.search && String(req.query.search).trim()) {
      query.submittedContent = { $regex: escapeRegex(String(req.query.search).trim()), $options: 'i' };
    }
    const dateFilter = buildDateFilter(req.query.from, req.query.to);
    if (dateFilter) {
      query.createdAt = dateFilter;
    }

    const [scans, total] = await Promise.all([
      Scan.find(query)
        .populate('userId', 'email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Scan.countDocuments(query),
    ]);

    const formatted = scans.map(s => ({
      id: s._id.toString(),
      userEmail: s.userId?.email || 'Unknown user',
      analysisType: s.analysisType,
      submittedContent: s.submittedContent,
      riskScore: s.riskScore,
      riskClassification: s.riskClassification,
      scoringMetadata: s.scoringMetadata,
      detectedIndicators: s.detectedIndicators,
      evidence: s.evidence,
      explanations: s.explanations,
      recommendedActions: s.recommendedActions,
      createdAt: s.createdAt,
    }));

    return successResponse(
      res,
      {
        scans: formatted,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit) || 1,
        },
      },
      'Registered scan records retrieved successfully'
    );
  } catch (err) {
    return next(err);
  }
}

export async function getThreatIntelligence(req, res, next) {
  try {
    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 13);
    fourteenDaysAgo.setHours(0, 0, 0, 0);

    const [topIndicatorsRaw, byTypeRaw, highRiskTrendRaw] = await Promise.all([
      Scan.aggregate([
        { $unwind: '$detectedIndicators' },
        {
          $group: {
            _id: {
              id: '$detectedIndicators.id',
              title: '$detectedIndicators.title',
              severity: '$detectedIndicators.severity',
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      Scan.aggregate([
        {
          $group: {
            _id: '$analysisType',
            total: { $sum: 1 },
            avgScore: { $avg: '$riskScore' },
            highOrCritical: {
              $sum: {
                $cond: [{ $in: ['$riskClassification.level', ['HIGH', 'CRITICAL']] }, 1, 0],
              },
            },
          },
        },
      ]),
      Scan.aggregate([
        {
          $match: {
            createdAt: { $gte: fourteenDaysAgo },
            'riskClassification.level': { $in: ['HIGH', 'CRITICAL'] },
          },
        },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    const trendMap = new Map(highRiskTrendRaw.map(r => [r._id, r.count]));
    const highRiskTrend = [];
    for (let i = 0; i < 14; i++) {
      const d = new Date(fourteenDaysAgo);
      d.setDate(d.getDate() + i);
      const key = d.toISOString().slice(0, 10);
      highRiskTrend.push({ date: key, count: trendMap.get(key) || 0 });
    }

    return successResponse(
      res,
      {
        topIndicators: topIndicatorsRaw.map(item => ({
          id: item._id?.id || 'UNKNOWN',
          title: item._id?.title || item._id?.id || 'Unknown Indicator',
          severity: item._id?.severity || 'MEDIUM',
          count: item.count,
        })),
        byScannerType: byTypeRaw.map(t => ({
          analysisType: t._id,
          total: t.total,
          avgScore: Math.round(t.avgScore || 0),
          highOrCritical: t.highOrCritical,
        })),
        highRiskTrend,
      },
      'Threat intelligence metrics retrieved successfully'
    );
  } catch (err) {
    return next(err);
  }
}

export async function getSecurityEvents(req, res, next) {
  try {
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 50));
    const query = {};
    if (req.query.eventType && ['FAILED_LOGIN', 'RATE_LIMIT_HIT', 'DENIED_ADMIN_ACCESS'].includes(req.query.eventType)) {
      query.eventType = req.query.eventType;
    }

    const [events, countsRaw] = await Promise.all([
      SecurityEvent.find(query).sort({ createdAt: -1 }).limit(limit).lean(),
      SecurityEvent.aggregate([{ $group: { _id: '$eventType', count: { $sum: 1 } } }]),
    ]);

    const summary = {
      FAILED_LOGIN: 0,
      RATE_LIMIT_HIT: 0,
      DENIED_ADMIN_ACCESS: 0,
    };
    countsRaw.forEach(c => {
      if (c._id && summary[c._id] !== undefined) summary[c._id] = c.count;
    });

    return successResponse(
      res,
      { events, summary },
      'Security monitoring events retrieved successfully'
    );
  } catch (err) {
    return next(err);
  }
}

export async function getAuditLogs(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 50));
    const skip = (page - 1) * limit;

    const query = {};
    if (req.query.action && req.query.action !== 'ALL') {
      query.action = req.query.action;
    }
    if (req.query.target && String(req.query.target).trim()) {
      query.targetUserEmail = { $regex: escapeRegex(String(req.query.target).trim()), $options: 'i' };
    }
    const dateFilter = buildDateFilter(req.query.from, req.query.to);
    if (dateFilter) {
      query.createdAt = dateFilter;
    }

    const [logs, total] = await Promise.all([
      AdminAuditLog.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      AdminAuditLog.countDocuments(query),
    ]);

    return successResponse(
      res,
      {
        logs,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit) || 1,
        },
      },
      'Admin audit logs retrieved successfully'
    );
  } catch (err) {
    return next(err);
  }
}

export async function getAdminSystemHealth(req, res, next) {
  try {
    const dbState = getDatabaseState();
    const mem = process.memoryUsage();

    const [userCount, scanCount, guestAuditCount, auditLogCount, securityEventCount] = dbState.isConnected
      ? await Promise.all([
          User.countDocuments(),
          Scan.countDocuments(),
          ScanAudit.countDocuments(),
          AdminAuditLog.countDocuments(),
          SecurityEvent.countDocuments(),
        ])
      : [null, null, null, null, null];

    return successResponse(
      res,
      {
        status: dbState.isConnected ? 'healthy' : 'degraded',
        environment: env.NODE_ENV,
        nodeVersion: process.version,
        uptimeSeconds: Math.floor(process.uptime()),
        memoryMb: {
          rss: Math.round(mem.rss / (1024 * 1024)),
          heapUsed: Math.round(mem.heapUsed / (1024 * 1024)),
          heapTotal: Math.round(mem.heapTotal / (1024 * 1024)),
        },
        database: {
          connected: dbState.isConnected,
          state: dbState.state,
          collections: dbState.isConnected
            ? {
                users: userCount,
                scans: scanCount,
                scanAudits: guestAuditCount,
                adminAuditLogs: auditLogCount,
                securityEvents: securityEventCount,
              }
            : null,
        },
      },
      'System health metrics retrieved successfully'
    );
  } catch (err) {
    return next(err);
  }
}

export async function listAllReports(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const query = {};
    if (req.query.status && REPORT_STATUSES.includes(req.query.status)) {
      query.status = req.query.status;
    }

    const [reports, total] = await Promise.all([
      ScamReport.find(query)
        .populate('userId', 'email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      ScamReport.countDocuments(query),
    ]);

    return successResponse(
      res,
      {
        reports: reports.map(r => ({
          id: r._id.toString(),
          reporterEmail: r.userId?.email || 'Unknown user',
          category: r.category,
          description: r.description,
          suspiciousContent: r.suspiciousContent,
          supportingEvidence: r.supportingEvidence,
          status: r.status,
          adminNotes: r.adminNotes || '',
          createdAt: r.createdAt,
        })),
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit) || 1,
        },
      },
      'Citizen scam reports retrieved successfully'
    );
  } catch (err) {
    return next(err);
  }
}

export async function updateReportStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status, adminNotes } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return errorResponse(res, 'Report not found', 404, 'REPORT_NOT_FOUND');
    }

    if (!status || !REPORT_STATUSES.includes(status)) {
      return errorResponse(res, 'Invalid report status', 400, 'INVALID_REPORT_STATUS');
    }

    const report = await ScamReport.findById(id);
    if (!report) {
      return errorResponse(res, 'Report not found', 404, 'REPORT_NOT_FOUND');
    }

    const prevStatus = report.status;
    report.status = status;
    if (typeof adminNotes === 'string') {
      report.adminNotes = adminNotes.trim().slice(0, 1000);
    }
    await report.save();

    await AdminAuditLog.create({
      adminId: req.user._id,
      adminEmail: req.user.email,
      action: 'UPDATE_REPORT_STATUS',
      targetUserId: report.userId,
      details: { reportId: report._id.toString(), prevStatus, newStatus: status },
      ipAddress: req.ip,
    });

    return successResponse(
      res,
      {
        report: {
          id: report._id.toString(),
          status: report.status,
          adminNotes: report.adminNotes,
        },
      },
      'Scam report status updated successfully'
    );
  } catch (err) {
    return next(err);
  }
}
