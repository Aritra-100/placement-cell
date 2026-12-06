import '../auth/auth.model.js'; // registers the User model used by populate
import { StudentProfile } from '../students/students.model.js';
import { Company, Recruiter } from '../recruiters/recruiters.model.js';
import { Job } from '../jobs/jobs.model.js';
import { Application } from '../applications/applications.model.js';

function countsBy(rows, keys) {
  const out = Object.fromEntries(keys.map((k) => [k, 0]));
  for (const r of rows) out[r._id] = r.count;
  return out;
}
const groupBy = (field) => [{ $group: { _id: `$${field}`, count: { $sum: 1 } } }];

export async function getDashboardStatistics() {
  const now = new Date();

  const [
    totalStudents, verificationRows, placementRows,
    totalRecruiters, companyRows,
    jobRows, openJobs,
    applicationRows,
  ] = await Promise.all([
    StudentProfile.countDocuments(),
    StudentProfile.aggregate(groupBy('verification.status')),
    StudentProfile.aggregate(groupBy('placementStatus')),
    Recruiter.countDocuments(),
    Company.aggregate(groupBy('status')),
    Job.aggregate(groupBy('status')),
    Job.countDocuments({ status: 'approved', deadline: { $gt: now } }),
    Application.aggregate(groupBy('status')),
  ]);

  const placement = countsBy(placementRows, ['not_placed', 'placed', 'ineligible']);
  const applications = countsBy(applicationRows, ['applied', 'under_review', 'shortlisted', 'rejected', 'selected', 'withdrawn']);

  return {
    students: {
      total: totalStudents,
      verification: countsBy(verificationRows, ['pending', 'verified', 'rejected']),
      placement,
      placementRate: totalStudents > 0 ? Number(((placement.placed / totalStudents) * 100).toFixed(2)) : 0,
    },
    recruiters: {
      total: totalRecruiters,
      companies: countsBy(companyRows, ['pending', 'approved', 'rejected']),
    },
    jobs: {
      byStatus: countsBy(jobRows, ['pending', 'approved', 'rejected', 'closed']),
      openNow: openJobs, 
    },
    applications: {
      total: Object.values(applications).reduce((a, b) => a + b, 0),
      byStatus: applications,
    },
  };
}

export async function getRecentApplications(limit = 10) {
  return Application.find()
    .sort({ appliedAt: -1, _id: -1 })
    .limit(limit)
    .select('jobId studentId status appliedAt')
    .populate('studentId', 'name email')
    .populate({ path: 'jobId', select: 'title companyId', populate: { path: 'companyId', select: 'name' } });
}