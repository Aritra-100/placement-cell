import { DEPARTMENTS, PROGRAMS } from '../students/students.constants.js';
import { CATEGORIES, AUDIENCES, LIST_STATUS } from './announcements.constants.js';

export const idParamSchema = { id: { type: 'objectId', required: true } };

const fields = {
  title: { type: 'string', minLength: 3, maxLength: 150 },
  body: { type: 'string', maxLength: 5000 },
  category: { type: 'string', enum: CATEGORIES },
  audience: { type: 'string', enum: AUDIENCES },
  departments: { type: 'array', items: 'string', itemEnum: DEPARTMENTS, maxItems: 10 },
  programs: { type: 'array', items: 'string', itemEnum: PROGRAMS, maxItems: 10 },
  batches: { type: 'array', items: 'number', itemInteger: true, itemMin: 2000, itemMax: 2100, maxItems: 10 },
  expiresAt: { type: 'date' },
};

export const createAnnouncementSchema = {
  ...fields,
  title: { ...fields.title, required: true },
  body: { ...fields.body, required: true },
};

export const updateAnnouncementSchema = { ...fields };

export const listQuerySchema = {
  page: { type: 'number', integer: true, min: 1 },
  limit: { type: 'number', integer: true, min: 1, max: 50 },
  category: { type: 'string', enum: CATEGORIES },
  status: { type: 'string', enum: LIST_STATUS }, 
};