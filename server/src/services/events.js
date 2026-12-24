import { User } from '../modules/auth/auth.model.js';
import { Recruiter } from '../modules/recruiters/recruiters.model.js';
import { Job } from '../modules/jobs/jobs.model.js';
import { Application } from '../modules/applications/applications.model.js';

export async function recruiterUserIds(companyId) {
    const rows = await Recruiter.find({ companyId }).select('userId').lean();
    return rows.map((r) => r.userId);
}

export async function coordinatorUserIds() {
    const rows = await User.find({ role: 'coordinator', status: 'active' }).select('_id').lean();
    return rows.map((u) => u._id);
}

export async function jobInfo(jobId) {
    return Job.findById(jobId).select('title companyId').lean();
}

export async function applicationsByIds(ids) {
    return Application.find({ _id: { $in: ids } }).select('studentId jobId').lean();
}