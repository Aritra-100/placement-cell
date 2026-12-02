import { ApiError } from '../../utils/APIError.js';
import { parsePagination, paginated } from '../../utils/pagination.js';
import { Company, Recruiter } from './recruiters.model.js';

export async function createProfile(userId, input) {
  if (await Recruiter.exists({ userId })) {
    throw ApiError.conflict('Recruiter profile already exists', { code: 'PROFILE_EXISTS' });
  }
  const { companyName, phone, designation, ...companyFields } = input;
  const nameKey = companyName.toLowerCase();
  if (await Company.exists({ nameKey })) {
    throw ApiError.conflict('A company with this name already exists', { code: 'COMPANY_EXISTS' });
  }
  const company = await Company.create({ name: companyName, nameKey, ...companyFields });
  const recruiter = await Recruiter.create({ userId, companyId: company._id, phone, designation });
  return { recruiter, company };
}

export async function getProfile(userId) {
  const recruiter = await Recruiter.findOne({ userId });
  if (!recruiter) throw ApiError.notFound('Recruiter profile not found', { code: 'PROFILE_NOT_FOUND' });
  const company = await Company.findById(recruiter.companyId);
  return { recruiter, company };
}

export async function listCompanies(query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = query.status ? { status: query.status } : {};
  const [items, total] = await Promise.all([
    Company.find(filter).sort({ createdAt: -1, _id: 1 }).skip(skip).limit(limit),
    Company.countDocuments(filter),
  ]);
  return paginated(items, total, { page, limit });
}

export async function setCompanyApproval(id, reviewerId, { status, note }) {
  if (status === 'rejected' && !note) {
    throw ApiError.validation('Validation failed', {
      details: [{ field: 'note', message: 'note is required when rejecting a company' }],
    });
  }
  const company = await Company.findById(id);
  if (!company) throw ApiError.notFound('Company not found');
  if (company.status !== 'pending') {
    throw ApiError.conflict('Only pending companies can be reviewed', { code: 'COMPANY_NOT_PENDING' });
  }
  company.status = status;
  company.reviewNote = note ?? undefined;
  company.reviewedBy = reviewerId;
  company.reviewedAt = new Date();
  await company.save();
  return company;
}
