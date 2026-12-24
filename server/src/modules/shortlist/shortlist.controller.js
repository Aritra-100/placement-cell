import { asyncHandler } from '../../utils/asyncHandler.js';
import * as service from './shortlist.service.js';
import { notify } from '../notifications/notifications.service.js';
import { recordAudit } from '../audit/audit.service.js';
import { applicationsByIds, jobInfo } from '../../services/events.js';

export const shortlistOne = asyncHandler(async (req, res) => {
  const application = await service.shortlistOne(req.user, req.valid.body);
  const job = await jobInfo(application.jobId);
  await recordAudit(req, { action: 'application.shortlisted', entityType: 'Application', entityId: application.id, summary: `Application for "${job?.title}" shortlisted` });
  await notify(application.studentId, {
    type: 'application',
    title: 'You were shortlisted',
    message: `Your application for "${job?.title}" was shortlisted.`,
    relatedType: 'Application',
    relatedId: application.id,
  });
  res.json({ data: { application } });
});

export const shortlistMany = asyncHandler(async (req, res) => {
  const result = await service.shortlistMany(req.user, req.valid.body);
  const apps = await applicationsByIds(result.shortlisted || []);
  for (const a of apps) {
    const job = await jobInfo(a.jobId);
    await notify(a.studentId, {
      type: 'application',
      title: 'You were shortlisted',
      message: `Your application for "${job?.title}" was shortlisted.`,
      relatedType: 'Application',
      relatedId: a._id,
    });
  }
  if (apps.length) {
    await recordAudit(req, { action: 'application.shortlisted', entityType: 'Application', summary: `${apps.length} applications shortlisted (bulk)` });
  }
  res.json({ data: result });
});

export const listForJob = asyncHandler(async (req, res) => {
  res.json(await service.listShortlisted(req.valid.params.jobId, req.user, req.valid.query));
});