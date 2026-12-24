import { asyncHandler } from '../../utils/asyncHandler.js';
import * as service from './interviews.service.js';
import { notify } from '../notifications/notifications.service.js';
import { recordAudit } from '../audit/audit.service.js';

const when = (d) => new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' });
const studentOf = (i) => i.studentId?._id || i.studentId;
const titleOf = (i) => i.jobId?.title || 'your application';

export const create = asyncHandler(async (req, res) => {
  const interview = await service.createInterview(req.user, req.valid.body);
  await recordAudit(req, { action: 'interview.scheduled', entityType: 'Interview', entityId: interview.id, summary: `Interview scheduled for ${when(interview.scheduledAt)}` });
  await notify(studentOf(interview), {
    type: 'interview',
    title: 'Interview scheduled',
    message: `Round ${interview.round} for "${titleOf(interview)}" on ${when(interview.scheduledAt)}.`,
    relatedType: 'Interview',
    relatedId: interview.id,
  });
  res.status(201).json({ data: { interview } });
});

export const list = asyncHandler(async (req, res) => {
  res.json(await service.listInterviews(req.user, req.valid.query));
});

export const getOne = asyncHandler(async (req, res) => {
  const interview = await service.getInterview(req.valid.params.id, req.user);
  res.json({ data: { interview } });
});

export const update = asyncHandler(async (req, res) => {
  const interview = await service.updateInterview(req.valid.params.id, req.user, req.valid.body);
  await notify(studentOf(interview), {
    type: 'interview',
    title: 'Interview updated',
    message: `"${titleOf(interview)}" interview is now on ${when(interview.scheduledAt)}.`,
    relatedType: 'Interview',
    relatedId: interview.id,
  });
  res.json({ data: { interview } });
});

export const cancel = asyncHandler(async (req, res) => {
  const interview = await service.cancelInterview(req.valid.params.id, req.user);
  await recordAudit(req, { action: 'interview.cancelled', entityType: 'Interview', entityId: interview.id, summary: 'Interview cancelled' });
  await notify(studentOf(interview), {
    type: 'interview',
    title: 'Interview cancelled',
    message: `Your interview for "${titleOf(interview)}" was cancelled.`,
    relatedType: 'Interview',
    relatedId: interview.id,
  });
  res.json({ data: { interview } });
});

export const outcome = asyncHandler(async (req, res) => {
  const interview = await service.recordOutcome(req.valid.params.id, req.user, req.valid.body);
  await recordAudit(req, { action: `interview.${interview.result}`, entityType: 'Interview', entityId: interview.id, summary: `Interview result: ${interview.result}` });
  await notify(studentOf(interview), {
    type: 'interview',
    title: 'Interview result',
    message: interview.result === 'selected'
      ? `You were selected after the interview for "${titleOf(interview)}". Congratulations!`
      : `Your interview for "${titleOf(interview)}" had the result: ${interview.result}.`,
    relatedType: 'Interview',
    relatedId: interview.id,
  });
  res.json({ data: { interview } });
});