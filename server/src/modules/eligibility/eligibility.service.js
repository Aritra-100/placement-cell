import { ApiError } from '../../utils/APIError.js';
import { StudentProfile } from '../students/students.model.js';
import { Job } from '../jobs/jobs.model.js';

export function evaluateEligibility(profile, job) {
  const rules = job.eligibility || {};
  const reasons = [];

  if (rules.minCgpa && profile.cgpa < rules.minCgpa) {
    reasons.push(`Minimum CGPA is ${rules.minCgpa} (yours is ${profile.cgpa})`);
  }
  if (rules.maxActiveBacklogs !== undefined && rules.maxActiveBacklogs !== null
      && (profile.backlogs ?? 0) > rules.maxActiveBacklogs) {
    reasons.push(`At most ${rules.maxActiveBacklogs} active backlogs allowed`);
  }
  if (rules.departments?.length && !rules.departments.includes(profile.department)) {
    reasons.push(`Open only to departments: ${rules.departments.join(', ')}`);
  }
  if (rules.programs?.length && !rules.programs.includes(profile.program)) {
    reasons.push(`Open only to programs: ${rules.programs.join(', ')}`);
  }
  if (rules.batches?.length && !rules.batches.includes(profile.batch)) {
    reasons.push(`Open only to batches: ${rules.batches.join(', ')}`);
  }

  return { eligible: reasons.length === 0, reasons };
}

function result(profile, job, evaluation) {
  return {
    jobId: job._id,
    studentProfileId: profile._id,
    ...evaluation,
    message: evaluation.eligible ? 'The student is eligible for this job' : 'The student is not eligible for this job',
  };
}

export async function checkMyEligibility(userId, jobId) {
  const job = await Job.findById(jobId);
  if (!job || job.status !== 'approved' || job.deadline <= new Date()) throw ApiError.notFound('Job not found');

  const profile = await StudentProfile.findOne({ userId });
  if (!profile) {
    throw ApiError.conflict('Complete your student profile first', { code: 'PROFILE_REQUIRED' });
  }
  return result(profile, job, evaluateEligibility(profile, job));
}

export async function checkStudentEligibility(profileId, jobId) {
  const [profile, job] = await Promise.all([StudentProfile.findById(profileId), Job.findById(jobId)]);
  if (!profile) throw ApiError.notFound('Student not found');
  if (!job) throw ApiError.notFound('Job not found');
  return result(profile, job, evaluateEligibility(profile, job));
}