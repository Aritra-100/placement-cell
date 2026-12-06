import { ApiError } from '../../utils/APIError.js';
import { parsePagination, paginated } from '../../utils/pagination.js';
import '../auth/auth.model.js'; 
import { StudentProfile } from '../students/students.model.js';
import { Recruiter } from '../recruiters/recruiters.model.js';
import { Job } from '../jobs/jobs.model.js';
import { evaluateEligibility } from '../eligibility/eligibility.service.js';
import { Application } from './applications.model.js';
import { STATUS_TRANSITIONS, WITHDRAWABLE } from './applications.constants.js';

const JOB_POPULATE = {
  path: 'jobId',
  select: 'title jobType deadline status location ctcLpa stipendMonthly companyId',
  populate: { path: 'companyId', select: 'name' },
};

async function recruiterCompanyId(userId) {
  const r = await Recruiter.findOne({ userId }).select('companyId').lean();
  return r?.companyId ?? null;
}

// Students see their own; recruiters only their company's; coordinator/dev all.
async function assertCanView(application, user) {
  if (user.role === 'student') {
    if (String(application.studentId) !== String(user.id)) throw ApiError.notFound('Application not found');
  } else if (user.role === 'recruiter') {
    const companyId = await recruiterCompanyId(user.id);
    if (!companyId || String(companyId) !== String(application.companyId)) throw ApiError.notFound('Application not found');
  }
}

export async function applyToJob(user, { jobId, coverLetter }) {
  const job = await Job.findById(jobId);
  if (!job || job.status !== 'approved') throw ApiError.notFound('Job not found');
  if (job.deadline <= new Date()) {
    throw ApiError.conflict('The deadline for this job has passed', { code: 'JOB_NOT_OPEN' });
  }

  const profile = await StudentProfile.findOne({ userId: user.id });
  if (!profile) {
    throw ApiError.conflict('Complete your student profile before applying', { code: 'PROFILE_REQUIRED' });
  }
  if (!profile.resume?.key) {
    throw ApiError.conflict('Upload your resume before applying', { code: 'RESUME_REQUIRED' });
  }

  const { eligible, reasons } = evaluateEligibility(profile, job);
  if (!eligible) {
    throw ApiError.forbidden('You are not eligible for this job', { code: 'NOT_ELIGIBLE', details: { reasons } });
  }

  try {
    return await Application.create({
      jobId: job._id,
      studentId: user.id,
      companyId: job.companyId,
      coverLetter,
      resume: { key: profile.resume.key, originalName: profile.resume.originalName },
      statusHistory: [{ status: 'applied', by: user.id }],
    });
  } catch (err) {
    if (err.code === 11000) {
      throw ApiError.conflict('You have already applied for this job', { code: 'ALREADY_APPLIED' });
    }
    throw err;
  }
}

export async function listMine(userId, query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = { studentId: userId };
  if (query.status) filter.status = query.status;
  const [items, total] = await Promise.all([
    Application.find(filter).sort({ appliedAt: -1, _id: 1 }).skip(skip).limit(limit).populate(JOB_POPULATE),
    Application.countDocuments(filter),
  ]);
  return paginated(items, total, { page, limit });
}

export async function listForJob(jobId, user, query) {
  const job = await Job.findById(jobId).select('companyId');
  if (!job) throw ApiError.notFound('Job not found');
  if (user.role === 'recruiter') {
    const companyId = await recruiterCompanyId(user.id);
    if (!companyId || String(companyId) !== String(job.companyId)) throw ApiError.notFound('Job not found');
  }

  const { page, limit, skip } = parsePagination(query);
  const filter = { jobId };
  if (query.status) filter.status = query.status;
  const [items, total] = await Promise.all([
    Application.find(filter).sort({ appliedAt: 1, _id: 1 }).skip(skip).limit(limit).populate('studentId', 'name email'),
    Application.countDocuments(filter),
  ]);
    
const profiles = await StudentProfile.find({ userId: { $in: items.map((a) => a.studentId._id) } })
    .select('userId studentId department program batch cgpa backlogs skills').lean();
  const byUser = new Map(profiles.map((p) => [String(p.userId), p]));
  const data = items.map((a) => {
    const json = a.toJSON();
    const p = byUser.get(String(a.studentId._id));
    json.student = {
      name: a.studentId.name,
      email: a.studentId.email,
      ...(p && { rollNo: p.studentId, department: p.department, program: p.program, batch: p.batch, cgpa: p.cgpa, backlogs: p.backlogs, skills: p.skills }),
    };
    json.studentId = a.studentId._id;
    return json;
  });
  return paginated(data, total, { page, limit });
}

export async function getApplication(id, user) {
  const application = await Application.findById(id).populate(JOB_POPULATE);
  if (!application) throw ApiError.notFound('Application not found');
  await assertCanView(application, user);
  return application;
}

export async function updateStatus(id, user, { status, note }) {
  const application = await Application.findById(id);
  if (!application) throw ApiError.notFound('Application not found');
  await assertCanView(application, user);

  const allowed = STATUS_TRANSITIONS[application.status] || [];
  if (!allowed.includes(status)) {
    throw ApiError.conflict(`Cannot change status from ${application.status} to ${status}`, { code: 'INVALID_TRANSITION' });
  }
  application.status = status;
  application.statusHistory.push({ status, by: user.id, note });
  await application.save();
  return application;
}

export async function withdraw(id, user) {
  const application = await Application.findById(id);
  if (!application || String(application.studentId) !== String(user.id)) {
    throw ApiError.notFound('Application not found');
  }
  if (!WITHDRAWABLE.includes(application.status)) {
    throw ApiError.conflict(`An application that is ${application.status} cannot be withdrawn`, { code: 'INVALID_TRANSITION' });
  }
  application.status = 'withdrawn';
  application.statusHistory.push({ status: 'withdrawn', by: user.id });
  await application.save();
  return application;
}