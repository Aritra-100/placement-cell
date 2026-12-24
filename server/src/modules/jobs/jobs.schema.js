import { DEPARTMENTS, PROGRAMS } from '../students/students.constants.js';
import { JOB_TYPES, JOB_STATUS, WORK_MODES } from './jobs.constants.js';

export const idParamSchema = {
  id: { type: 'objectId', required: true },
};

const fields = {
  title: { type: 'string', minLength: 3, maxLength: 100 },
  description: { type: 'string', minLength: 20, maxLength: 5000 },
  location: { type: 'string', maxLength: 100 },
  jobType: { type: 'string', enum: JOB_TYPES },
  ctcLpa: { type: 'number', min: 0, max: 500 },
  stipendMonthly: { type: 'number', min: 0, max: 1000000 },
  openings: { type: 'number', integer: true, min: 1, max: 1000 },
  workMode: { type: 'string', enum: WORK_MODES },
  durationMonths: { type: 'number', integer: true, min: 1, max: 60 },
  skills: { type: 'array', items: 'string', itemMaxLength: 40, maxItems: 20 },
  perks: { type: 'array', items: 'string', itemMaxLength: 60, maxItems: 12 },
  rounds: { type: 'array', items: 'string', itemMaxLength: 100, maxItems: 10 },
  deadline: { type: 'date' },
  departments: { type: 'array', items: 'string', itemEnum: DEPARTMENTS, maxItems: 10 },
  programs: { type: 'array', items: 'string', itemEnum: PROGRAMS, maxItems: 10 },
  batches: { type: 'array', items: 'number', itemInteger: true, itemMin: 2000, itemMax: 2100, maxItems: 10 },
  minCgpa: { type: 'number', min: 0, max: 10 },
  maxBacklogs: { type: 'number', integer: true, min: 0, max: 50 },
};

export const createJobSchema = {
  ...fields,
  title: { ...fields.title, required: true },
  description: { ...fields.description, required: true },
  jobType: { ...fields.jobType, required: true },
  deadline: { ...fields.deadline, required: true },
};

export const updateJobSchema = { ...fields };

const paging = {
  page: { type: 'number', integer: true, min: 1 },
  limit: { type: 'number', integer: true, min: 1, max: 50 },
};

export const listOpenSchema = {
  ...paging,
  jobType: { type: 'string', enum: JOB_TYPES },
  workMode: { type: 'string', enum: WORK_MODES },
  search: { type: 'string', maxLength: 100 },
};

export const listMineSchema = {
  ...paging,
  status: { type: 'string', enum: JOB_STATUS },
};

export const listAllSchema = {
  ...paging,
  status: { type: 'string', enum: JOB_STATUS },
  jobType: { type: 'string', enum: JOB_TYPES },
  companyId: { type: 'objectId' },
  search: { type: 'string', maxLength: 100 },
};

export const approvalSchema = {
  status: { type: 'string', required: true, enum: ['approved', 'rejected'] },
  note: { type: 'string', maxLength: 300 },
};