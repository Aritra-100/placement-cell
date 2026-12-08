import { NOTIFICATION_TYPES } from './notifications.constants.js';

export const idParamSchema = { id: { type: 'objectId', required: true } };

export const listQuerySchema = {
  page: { type: 'number', integer: true, min: 1 },
  limit: { type: 'number', integer: true, min: 1, max: 50 },
  unread: { type: 'boolean' },
  type: { type: 'string', enum: NOTIFICATION_TYPES },
};