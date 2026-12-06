import { APPLICATION_STATUS } from './applications.constants.js';

export const idParamSchema = { id: { type: 'objectId', required: true } };
export const jobParamSchema = { jobId: { type: 'objectId', required: true } };

export const createApplicationSchema = {
  jobId: { type: 'objectId', required: true },
  coverLetter: { type: 'string', maxLength: 2000 },
};

const paging = {
  page: { type: 'number', integer: true, min: 1 },
  limit: { type: 'number', integer: true, min: 1, max: 50 },
};

export const listMineSchema = { ...paging, status: { type: 'string', enum: APPLICATION_STATUS } };
export const listForJobSchema = { ...paging, status: { type: 'string', enum: APPLICATION_STATUS } };

export const updateStatusSchema = {
  status: { type: 'string', required: true, enum: APPLICATION_STATUS.filter((s) => s !== 'applied' && s !== 'withdrawn') },
  note: { type: 'string', maxLength: 300 },
};