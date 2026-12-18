import { DEPARTMENTS, PROGRAMS } from './students.constants.js';

export const profileSchema = {
  studentId: {
    type: 'string', required: true, minLength: 3, maxLength: 10,
    pattern: /^[A-Za-z0-9-]+$/, patternMessage: 'studentId may contain only letters, numbers and dashes',
  },
  phone: { type: 'string', pattern: /^[0-9+\-\s]{7,15}$/, patternMessage: 'phone must be 7 to 15 digits' },
  address: { type: 'string', maxLength: 200 },
  dateOfBirth: { type: 'date' },
  institution: { type: 'string', required: true, maxLength: 100 },
  department: { type: 'string', required: true, enum: DEPARTMENTS },
  program: { type: 'string', required: true, enum: PROGRAMS },
  batch: { type: 'number', required: true, integer: true, min: 2000, max: 2100 },
  year: { type: 'number', required: true, integer: true, min: 1, max: 6 },
  cgpa: { type: 'number', required: true, min: 0, max: 10 },
  backlogs: { type: 'number', integer: true, min: 0, max: 50, default: 0 },
  skills: { type: 'array', items: 'string', maxItems: 30, itemMaxLength: 40 },
  courses: { type: 'array', items: 'string', maxItems: 30, itemMaxLength: 40 },
  certifications: { type: 'array', items: 'string', maxItems: 30, itemMaxLength: 40 },
};

export const idParamSchema = {
  id: { type: 'objectId', required: true },
};

export const listQuerySchema = {
  page: { type: 'number', integer: true, min: 1 },
  limit: { type: 'number', integer: true, min: 1, max: 50 },
  verification: { type: 'string', enum: ['pending', 'verified', 'rejected'] },
  department: { type: 'string', enum: DEPARTMENTS },
  program: { type: 'string', enum: PROGRAMS },
  batch: { type: 'number', integer: true, min: 2000, max: 2100 },
  placementStatus: { type: 'string', enum: ['not_placed', 'placed', 'ineligible'] },
};

export const placementStatusSchema = {
  placementStatus: { type: 'string', required: true, enum: ['not_placed', 'placed', 'ineligible'] },
};

export const verificationSchema = {
  status: { type: 'string', required: true, enum: ['verified', 'rejected'] },
  remarks: { type: 'string', maxLength: 300 },
};