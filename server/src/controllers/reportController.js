/**
 * TRAPSHIELD Scam Report Controller
 *
 * STRICT OWNERSHIP ISOLATION:
 * Citizens can only submit reports under their own userId and view their own reports.
 */

import { ScamReport, SCAM_CATEGORIES } from '../models/ScamReport.js';
import { successResponse, errorResponse } from '../utils/apiResponse.js';

export async function createReport(req, res, next) {
  try {
    const { category, description, suspiciousContent, supportingEvidence } = req.body || {};

    if (!category || !SCAM_CATEGORIES.includes(category)) {
      return errorResponse(res, 'Please select a valid scam category.', 400, 'INVALID_CATEGORY');
    }

    if (!description || typeof description !== 'string' || description.trim().length < 10) {
      return errorResponse(res, 'Please provide a description of at least 10 characters.', 400, 'INVALID_DESCRIPTION');
    }

    if (!suspiciousContent || typeof suspiciousContent !== 'string' || suspiciousContent.trim().length < 3) {
      return errorResponse(res, 'Please include the suspicious message, URL, or offer content.', 400, 'INVALID_CONTENT');
    }

    const report = await ScamReport.create({
      userId: req.user._id,
      category,
      description: description.trim().slice(0, 2000),
      suspiciousContent: suspiciousContent.trim().slice(0, 4000),
      supportingEvidence: typeof supportingEvidence === 'string' ? supportingEvidence.trim().slice(0, 2000) : '',
      status: 'SUBMITTED',
    });

    return successResponse(
      res,
      {
        report: {
          id: report._id.toString(),
          category: report.category,
          description: report.description,
          suspiciousContent: report.suspiciousContent,
          supportingEvidence: report.supportingEvidence,
          status: report.status,
          createdAt: report.createdAt,
        },
      },
      'Scam report submitted successfully',
      201
    );
  } catch (err) {
    return next(err);
  }
}

export async function getMyReports(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const skip = (page - 1) * limit;

    const [reports, total] = await Promise.all([
      ScamReport.find({ userId: req.user._id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      ScamReport.countDocuments({ userId: req.user._id }),
    ]);

    return successResponse(
      res,
      {
        reports: reports.map(r => ({
          id: r._id.toString(),
          category: r.category,
          description: r.description,
          suspiciousContent: r.suspiciousContent,
          supportingEvidence: r.supportingEvidence,
          status: r.status,
          adminNotes: r.adminNotes || '',
          createdAt: r.createdAt,
          updatedAt: r.updatedAt,
        })),
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit) || 1,
        },
      },
      'Personal scam reports retrieved successfully'
    );
  } catch (err) {
    return next(err);
  }
}
