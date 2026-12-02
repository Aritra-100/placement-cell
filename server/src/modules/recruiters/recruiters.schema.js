import { COMPANY_STATUS } from './recruiters.constants.js';

export const idParamSchema = { id: { type: 'objectId', required: true } };

export const createProfileSchema = {
  phone: { type: 'string', required: true, pattern: /^[0-9+\-\s]{7,20}$/, patternMessage: 'phone must be a valid number' },
  designation: { type: 'string', maxLength: 100 },
  companyName: { type: 'string', required: true, minLength: 2, maxLength: 100 },
  website: { type: 'string', maxLength: 200, pattern: /^https?:\/\/\S+$/i, patternMessage: 'website must start with http:// or https://' },
  industry: { type: 'string', maxLength: 100 },
  location: { type: 'string', maxLength: 100 },
};

export const listCompaniesSchema = {
  page: { type: 'number', integer: true, min: 1 },
  limit: { type: 'number', integer: true, min: 1, max: 50 },
  status: { type: 'string', enum: COMPANY_STATUS },
};

export const companyApprovalSchema = {
  status: { type: 'string', required: true, enum: ['approved', 'rejected'] },
  note: { type: 'string', maxLength: 300 },
};
