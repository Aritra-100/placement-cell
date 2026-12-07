import { StudentProfile } from '../students/students.model.js';
import { Company, Recruiter } from '../recruiters/recruiters.model.js';
import { Job } from '../jobs/jobs.model.js';
import { Application } from '../applications/applications.model.js';

const rate = (part, whole) => (whole > 0 ? Number(((part / whole) * 100).toFixed(2)) : 0);

function countsBy(rows, keys) {
  const out = Object.fromEntries(keys.map((k) => [k, 0]));
  for (const r of rows) out[r._id] = r.count;
  return out;
}

// Overall placement numbers
export async function getPlacementAnalytics({ batch } = {}) {
  const studentFilter = batch ? { batch } : {};
  const [totalStudents, placedStudents, ineligibleStudents, totalJobs, openJobs, totalApplications, totalCompanies] =
    await Promise.all([
      StudentProfile.countDocuments(studentFilter),
      StudentProfile.countDocuments({ ...studentFilter, placementStatus: 'placed' }),
      StudentProfile.countDocuments({ ...studentFilter, placementStatus: 'ineligible' }),
      Job.countDocuments(),
      Job.countDocuments({ status: 'approved', deadline: { $gt: new Date() } }),
      Application.countDocuments(),
      Company.countDocuments({ status: 'approved' }),
    ]);
  const totalRecruiters = await Recruiter.countDocuments();

  return {
    batch: batch ?? null,
    students: {
      total: totalStudents,
      placed: placedStudents,
      unplaced: totalStudents - placedStudents - ineligibleStudents,
      ineligible: ineligibleStudents,
      placementRate: rate(placedStudents, totalStudents),
    },
    jobs: { total: totalJobs, openNow: openJobs },
    applications: { total: totalApplications },
    companies: { approved: totalCompanies, recruiters: totalRecruiters },
  };
}

// One row per department.
export async function getDepartmentWisePlacements({ batch } = {}) {
  const rows = await StudentProfile.aggregate([
    ...(batch ? [{ $match: { batch } }] : []),
    {
      $group: {
        _id: '$department',
        totalStudents: { $sum: 1 },
        placedStudents: { $sum: { $cond: [{ $eq: ['$placementStatus', 'placed'] }, 1, 0] } },
      },
    },
    { $sort: { _id: 1 } },
  ]);
  return rows.map((r) => ({
    department: r._id,
    totalStudents: r.totalStudents,
    placedStudents: r.placedStudents,
    placementRate: rate(r.placedStudents, r.totalStudents),
  }));
}

export async function getApplicationStatistics() {
  const rows = await Application.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
  const byStatus = countsBy(rows, ['applied', 'under_review', 'shortlisted', 'rejected', 'selected', 'withdrawn']);
  return {
    total: Object.values(byStatus).reduce((a, b) => a + b, 0),
    byStatus,
  };
}

// Companies which received most applications, how many students they selected.
export async function getTopCompanies(limit = 5) {
  return Application.aggregate([
    {
      $group: {
        _id: '$companyId',
        totalApplications: { $sum: 1 },
        selected: { $sum: { $cond: [{ $eq: ['$status', 'selected'] }, 1, 0] } },
      },
    },
    { $sort: { totalApplications: -1, _id: 1 } },
    { $limit: limit },
    { $lookup: { from: Company.collection.name, localField: '_id', foreignField: '_id', as: 'company' } },
    { $unwind: '$company' },
    { $project: { _id: 0, companyId: '$_id', company: '$company.name', totalApplications: 1, selected: 1 } },
  ]);
}