import { ApiError } from '../../utils/APIError.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { Company, Recruiter } from './recruiters.model.js';

export const requireApprovedCompany = asyncHandler(async (req, res, next) => {
  const recruiter = await Recruiter.findOne({ userId: req.user.id }).select('companyId').lean();
  const company = recruiter ? await Company.findById(recruiter.companyId) : null;
  if (!company || company.status !== 'approved') {
    throw ApiError.forbidden('Your company has not been approved yet', { code: 'COMPANY_NOT_APPROVED' });
  }
  req.company = company;
  next();
});
