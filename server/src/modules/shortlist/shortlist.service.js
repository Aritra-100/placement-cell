import { ApiError } from '../../utils/APIError.js';
import { listForJob, updateStatus } from '../applications/applications.service.js';

// There is no separate "shortlist" collection. Shortlisting IS the application status
// 'shortlisted', so the status, its history and the permission checks live in one place
// (applications.service.js) and can never disagree with a second copy.

export function shortlistOne(user, { applicationId, remarks }) {
  return updateStatus(applicationId, user, { status: 'shortlisted', note: remarks });
}

// Shortlists many applications
export async function shortlistMany(user, { applicationIds, remarks }) {
  const ids = [...new Set(applicationIds)];
  const shortlisted = [];
  const failed = [];

  for (const applicationId of ids) {
    try {
      await updateStatus(applicationId, user, { status: 'shortlisted', note: remarks });
      shortlisted.push(applicationId);
    } catch (err) {
      if (!(err instanceof ApiError)) throw err;
      failed.push({ applicationId, code: err.code, message: err.message });
    }
  }
  return { shortlisted, failed };
}

export function listShortlisted(jobId, user, query) {
  return listForJob(jobId, user, { ...query, status: 'shortlisted' });
}