import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createReport } from '../../server/src/controllers/reportController.js';
import { SCAM_CATEGORIES, REPORT_STATUSES } from '../../server/src/models/ScamReport.js';

function createMockRes() {
  return {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

test('ScamReport enums define expected categories and statuses', () => {
  assert.ok(SCAM_CATEGORIES.includes('PHISHING'));
  assert.ok(SCAM_CATEGORIES.includes('FAKE_JOB'));
  assert.ok(SCAM_CATEGORIES.includes('UPI_FRAUD'));
  assert.deepEqual(REPORT_STATUSES, ['SUBMITTED', 'UNDER_REVIEW', 'VERIFIED', 'DISMISSED']);
});

test('createReport rejects invalid category, short description, or missing content', async () => {
  const reqBadCat = { user: { _id: 'u1' }, body: { category: 'INVALID', description: 'Valid description text', suspiciousContent: 'http://bad.xyz' } };
  const resBadCat = createMockRes();
  await createReport(reqBadCat, resBadCat, () => {});
  assert.equal(resBadCat.statusCode, 400);
  assert.equal(resBadCat.body.errorCode, 'INVALID_CATEGORY');

  const reqShortDesc = { user: { _id: 'u1' }, body: { category: 'PHISHING', description: 'short', suspiciousContent: 'http://bad.xyz' } };
  const resShortDesc = createMockRes();
  await createReport(reqShortDesc, resShortDesc, () => {});
  assert.equal(resShortDesc.statusCode, 400);
  assert.equal(resShortDesc.body.errorCode, 'INVALID_DESCRIPTION');

  const reqEmptyContent = { user: { _id: 'u1' }, body: { category: 'PHISHING', description: 'Received suspicious SMS asking for OTP', suspiciousContent: '' } };
  const resEmptyContent = createMockRes();
  await createReport(reqEmptyContent, resEmptyContent, () => {});
  assert.equal(resEmptyContent.statusCode, 400);
  assert.equal(resEmptyContent.body.errorCode, 'INVALID_CONTENT');
});
