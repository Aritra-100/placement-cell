import { ApiError } from '../../utils/APIError.js';
import { parsePagination, paginated } from '../../utils/pagination.js';
import { Recruiter } from '../recruiters/recruiters.model.js';
import { Job } from './jobs.model.js';

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const COMPANY_FIELDS = 'name website industry location';
const withCompany = (q) => q.populate('companyId', COMPANY_FIELDS);


const ELIGIBILITY = {
    departments: 'departments',
    programs: 'programs',
    batches: 'batches',
    minCgpa: 'minCgpa',
    maxBacklogs: 'maxActiveBacklogs',
};

function applyInput(job, input) {
    for (const [key, value] of Object.entries(input)) {
        job.set(key in ELIGIBILITY ? `eligibility.${ELIGIBILITY[key]}` : key, value);
    }
}

function assertFutureDeadline(deadline) {
    if (deadline && deadline <= new Date()) {
        throw ApiError.validation('Validation failed', {
            details: [{ field: 'deadline', message: 'deadline must be in the future' }],
        });
    }
}

async function findOwnJob(companyId, id) {
    
    const job = await Job.findOne({ _id: id, companyId });
    if (!job) throw ApiError.notFound('Job not found');
    return job;
}

async function list(filter, query, sort) {
    const { page, limit, skip } = parsePagination(query);
    const [items, total] = await Promise.all([
        withCompany(Job.find(filter).sort(sort).skip(skip).limit(limit)),
        Job.countDocuments(filter),
    ]);
    return paginated(items, total, { page, limit });
}



export async function createJob(company, userId, input) {
    assertFutureDeadline(input.deadline);
    const job = new Job({ companyId: company._id, postedBy: userId });
    applyInput(job, input);
    await job.save();
    return job;
}

export function listMine(companyId, query) {
    const filter = { companyId };
    if (query.status) filter.status = query.status;
    return list(filter, query, { createdAt: -1, _id: 1 });
}

export async function updateJob(companyId, id, input) {
    const job = await findOwnJob(companyId, id);
    if (!['pending', 'rejected'].includes(job.status)) {
        throw ApiError.conflict('Only pending or rejected jobs can be edited', { code: 'JOB_NOT_EDITABLE' });
    }
    assertFutureDeadline(input.deadline);
    applyInput(job, input);

    if (job.status === 'rejected') {
        // editing a rejected job resubmits it
        job.status = 'pending';
        job.reviewedBy = undefined;
        job.reviewedAt = undefined;
        job.reviewNote = undefined;
    }
    await job.save();
    return job;
}

export async function closeJob(companyId, id) {
    const job = await findOwnJob(companyId, id);
    if (job.status !== 'approved') {
        throw ApiError.conflict('Only approved jobs can be closed', { code: 'JOB_NOT_CLOSABLE' });
    }
    job.status = 'closed';
    await job.save();
    return job;
}



export function listAll(query) {
    const filter = {};
    for (const key of ['status', 'jobType', 'companyId']) {
        if (query[key] !== undefined) filter[key] = query[key];
    }
    if (query.search) filter.title = new RegExp(escapeRegex(query.search), 'i');
    return list(filter, query, { createdAt: -1, _id: 1 });
}

export async function setApproval(id, reviewerId, { status, note }) {
    if (status === 'rejected' && !note) {
        throw ApiError.validation('Validation failed', {
            details: [{ field: 'note', message: 'note is required when rejecting a job' }],
        });
    }
    const job = await Job.findById(id);
    if (!job) throw ApiError.notFound('Job not found');
    if (job.status !== 'pending') {
        throw ApiError.conflict('Only pending jobs can be reviewed', { code: 'JOB_NOT_PENDING' });
    }
    if (status === 'approved' && job.deadline <= new Date()) {
        throw ApiError.conflict('The deadline has already passed', { code: 'DEADLINE_PASSED' });
    }
    job.status = status;
    job.reviewNote = note ?? undefined;
    job.reviewedBy = reviewerId;
    job.reviewedAt = new Date();
    await job.save();
    return job;
}

export function listOpen(query) {
    const filter = { status: 'approved', deadline: { $gt: new Date() } };
    if (query.jobType) filter.jobType = query.jobType;
    if (query.search) filter.title = new RegExp(escapeRegex(query.search), 'i');
    return list(filter, query, { deadline: 1, _id: 1 }); // closing soonest first
}



export async function getJob(id, user) {
    const job = await withCompany(Job.findById(id));
    if (!job) throw ApiError.notFound('Job not found');

    if (user.role === 'recruiter') {
        const recruiter = await Recruiter.findOne({ userId: user.id }).select('companyId').lean();
        if (!recruiter || String(recruiter.companyId) !== String(job.companyId?._id ?? job.companyId)) {
            throw ApiError.notFound('Job not found');
        }
    } else if (user.role === 'student') {
        if (job.status !== 'approved' || job.deadline <= new Date()) throw ApiError.notFound('Job not found');
    }
    return job; 
}