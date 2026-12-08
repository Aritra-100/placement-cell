import { BUG_CATEGORIES, BUG_SEVERITY, BUG_STATUS } from './bugs.constants.js';

export const idParamSchema = { id: { type: 'objectId', required: true } };

export const createBugSchema = {
  title: { type: 'string', required: true, minLength: 5, maxLength: 150 },
  description: { type: 'string', required: true, minLength: 10, maxLength: 3000 },
  category: { type: 'string', enum: BUG_CATEGORIES },
  severity: { type: 'string', enum: BUG_SEVERITY },
};

// only for dev
export const updateBugSchema = {
  status: { type: 'string', enum: BUG_STATUS },
  severity: { type: 'string', enum: BUG_SEVERITY },
  category: { type: 'string', enum: BUG_CATEGORIES },
  assignedTo: { type: 'objectId' },
  resolution: { type: 'string', maxLength: 2000 },
};

const paging = {
  page: { type: 'number', integer: true, min: 1 },
  limit: { type: 'number', integer: true, min: 1, max: 50 },
};

export const listMineSchema = { ...paging, status: { type: 'string', enum: BUG_STATUS } };

export const listAllSchema = {
  ...paging,
  status: { type: 'string', enum: BUG_STATUS },
  severity: { type: 'string', enum: BUG_SEVERITY },
  category: { type: 'string', enum: BUG_CATEGORIES },
  assignedTo: { type: 'objectId' },
};