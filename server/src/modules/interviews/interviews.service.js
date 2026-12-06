import { ApiError } from '../../utils/APIError.js';
import { parsePagination, paginated } from '../../utils/pagination.js';
import '../auth/auth.model.js';
import { Recruiter } from '../recruiters/recruiters.model.js';
import { Application } from '../applications/applications.model.js';
import { Interview } from './interviews.model.js';

const POPULATE = [
  { path: 'jobId', select: 'title' },
  { path: 'studentId', select: 'name email' },
];

async function recruiterCompanyId(userId) {
  const r = await Recruiter.findOne({ userId }).select('companyId').lean();
  return r?.companyId ?? null;
}

async function assertCanView(interview, user) {
  if (user.role === 'student') {
    if (String(interview.studentId?._id ?? interview.studentId) !== String(user.id)) throw ApiError.notFound('Interview not found');
  } else if (user.role === 'recruiter') {
    const companyId = await recruiterCompanyId(user.id);
    if (!companyId || String(companyId) !== String(interview.companyId)) throw ApiError.notFound('Interview not found');
  }
}

// Feedback is internal, so it is removed for students.
function present(interview, user) {
  const json = interview.toJSON();
  if (user.role === 'student') delete json.feedback;
  return json;
}

function fail(field, message) {
  return ApiError.validation('Validation failed', { details: [{ field, message }] });
}

function assertModeDetails({ mode, location, meetingLink }) {
  if (mode === 'online' && !meetingLink) throw fail('meetingLink', 'meetingLink is required for online interviews');
  if (mode === 'offline' && !location) throw fail('location', 'location is required for offline interviews');
}

// A student should not and cannot be in two interviews at the same time.
async function assertNoClash(studentId, scheduledAt, durationMin, ignoreId) {
  const start = scheduledAt.getTime();
  const end = start + durationMin * 60_000;
  const nearby = await Interview.find({
    studentId,
    status: 'scheduled',
    ...(ignoreId && { _id: { $ne: ignoreId } }),
    scheduledAt: { $gt: new Date(start - 8 * 3_600_000), $lt: new Date(end) },
  }).select('scheduledAt durationMin').lean();

  const clash = nearby.some((i) => {
    const s = i.scheduledAt.getTime();
    return s < end && s + i.durationMin * 60_000 > start;
  });
  if (clash) {
    throw ApiError.conflict('The student already has an interview at this time', { code: 'SCHEDULE_CONFLICT' });
  }
}

export async function createInterview(user, input) {
  const application = await Application.findById(input.applicationId);
  if (!application) throw ApiError.notFound('Application not found');
  await assertCanManage(application.companyId, user);

  if (application.status !== 'shortlisted') {
    throw ApiError.conflict('Interviews can only be scheduled for shortlisted applications', { code: 'APPLICATION_NOT_SHORTLISTED' });
  }
  if (input.scheduledAt <= new Date()) throw fail('scheduledAt', 'scheduledAt must be in the future');
  assertModeDetails(input);

  const durationMin = input.durationMin ?? 60;
  await assertNoClash(application.studentId, input.scheduledAt, durationMin);

  try {
    return await Interview.create({
      applicationId: application._id,
      jobId: application.jobId,
      companyId: application.companyId,
      studentId: application.studentId,
      scheduledBy: user.id,
      round: input.round,
      scheduledAt: input.scheduledAt,
      durationMin,
      mode: input.mode,
      location: input.mode === 'offline' ? input.location : undefined,
      meetingLink: input.mode === 'online' ? input.meetingLink : undefined,
    });
  } catch (err) {
    if (err.code === 11000) {
      throw ApiError.conflict('An interview for this round is already scheduled', { code: 'ROUND_ALREADY_SCHEDULED' });
    }
    throw err;
  }
}

// recruiter: only their own company. coordinator: any. (students/dev never reach this)
async function assertCanManage(companyId, user) {
  if (user.role === 'coordinator') return;
  const mine = await recruiterCompanyId(user.id);
  if (!mine || String(mine) !== String(companyId)) throw ApiError.notFound('Not found');
}

export async function listInterviews(user, query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = {};
  if (query.status) filter.status = query.status;
  if (query.jobId) filter.jobId = query.jobId;
  if (query.applicationId) filter.applicationId = query.applicationId;

  if (user.role === 'student') filter.studentId = user.id;
  if (user.role === 'recruiter') {
    const companyId = await recruiterCompanyId(user.id);
    if (!companyId) return paginated([], 0, { page, limit });
    filter.companyId = companyId;
  }

  const [items, total] = await Promise.all([
    Interview.find(filter).sort({ scheduledAt: 1, _id: 1 }).skip(skip).limit(limit).populate(POPULATE),
    Interview.countDocuments(filter),
  ]);
  return paginated(items.map((i) => present(i, user)), total, { page, limit });
}

export async function getInterview(id, user) {
  const interview = await Interview.findById(id).populate(POPULATE);
  if (!interview) throw ApiError.notFound('Interview not found');
  await assertCanView(interview, user);
  return present(interview, user);
}

async function loadManaged(id, user) {
  const interview = await Interview.findById(id);
  if (!interview) throw ApiError.notFound('Interview not found');
  await assertCanManage(interview.companyId, user);
  return interview;
}

function assertScheduled(interview) {
  if (interview.status !== 'scheduled') {
    throw ApiError.conflict(`The interview is already ${interview.status}`, { code: 'INTERVIEW_NOT_SCHEDULED' });
  }
}

export async function updateInterview(id, user, input) {
  const interview = await loadManaged(id, user);
  assertScheduled(interview);

  const next = {
    scheduledAt: input.scheduledAt ?? interview.scheduledAt,
    durationMin: input.durationMin ?? interview.durationMin,
    mode: input.mode ?? interview.mode,
    location: input.location ?? interview.location,
    meetingLink: input.meetingLink ?? interview.meetingLink,
  };
  if (input.scheduledAt && input.scheduledAt <= new Date()) throw fail('scheduledAt', 'scheduledAt must be in the future');
  assertModeDetails(next);

  const timeChanged = next.scheduledAt.getTime() !== interview.scheduledAt.getTime() || next.durationMin !== interview.durationMin;
  if (timeChanged) {
    await assertNoClash(interview.studentId, next.scheduledAt, next.durationMin, interview._id);
    interview.rescheduleCount += 1;
  }

  interview.scheduledAt = next.scheduledAt;
  interview.durationMin = next.durationMin;
  interview.mode = next.mode;
  interview.location = next.mode === 'offline' ? next.location : undefined;
  interview.meetingLink = next.mode === 'online' ? next.meetingLink : undefined;
  await interview.save();
  return interview;
}

export async function cancelInterview(id, user) {
  const interview = await loadManaged(id, user);
  assertScheduled(interview);
  interview.status = 'cancelled';
  await interview.save();
  return interview;
}

export async function recordOutcome(id, user, { result, feedback }) {
  const interview = await loadManaged(id, user);
  assertScheduled(interview);

  interview.status = 'completed';
  interview.result = result;
  interview.feedback = feedback;
  await interview.save();

  const application = await Application.findById(interview.applicationId);
  if (application && application.status === 'shortlisted') {
    application.status = result; 
    application.statusHistory.push({ status: result, by: user.id, note: `Interview round ${interview.round}` });
    await application.save();
  }
  return interview;
}