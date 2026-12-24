import { asyncHandler } from '../../utils/asyncHandler.js';
import * as service from './applications.service.js';
import { notify } from '../notifications/notifications.service.js';
import { recordAudit } from '../audit/audit.service.js';
import { jobInfo, recruiterUserIds } from '../../services/events.js';

const STATUS_TEXT = {
  under_review: 'is under review',
  shortlisted: 'was shortlisted',
  rejected: 'was not selected',
  selected: 'was selected. Congratulations!',
};

export const create = asyncHandler(async (req, res) => {
  const application = await service.applyToJob(req.user, req.valid.body);
  const job = await jobInfo(application.jobId);
  if (job) {
    await notify(await recruiterUserIds(job.companyId), {
      type: 'application',
      title: 'New application',
      message: `A student applied for "${job.title}".`,
      relatedType: 'Application',
      relatedId: application.id,
    });
  }
  res.status(201).json({ data: { application } });
});

export const listMine = asyncHandler(async (req, res) => {
  res.json(await service.listMine(req.user.id, req.valid.query));
});

export const listForJob = asyncHandler(async (req, res) => {
  res.json(await service.listForJob(req.valid.params.jobId, req.user, req.valid.query));
});

export const getOne = asyncHandler(async (req, res) => {
  const application = await service.getApplication(req.valid.params.id, req.user);
  res.json({ data: { application } });
});

export const updateStatus = asyncHandler(async (req, res) => {
  const application = await service.updateStatus(req.valid.params.id, req.user, req.valid.body);
  const job = await jobInfo(application.jobId);
  await recordAudit(req, {
    action: `application.${application.status}`,
    entityType: 'Application',
    entityId: application.id,
    summary: `Application for "${job?.title}" moved to ${application.status}`,
  });
  await notify(application.studentId, {
    type: 'application',
    title: 'Application update',
    message: `Your application for "${job?.title}" ${STATUS_TEXT[application.status] || application.status}.`,
    relatedType: 'Application',
    relatedId: application.id,
  });
  res.json({ data: { application } });
});

export const withdraw = asyncHandler(async (req, res) => {
  const application = await service.withdraw(req.valid.params.id, req.user);
  res.json({ data: { application } });
});