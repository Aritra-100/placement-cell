export const idParamSchema = { id: { type: 'objectId', required: true } };

export const listQuerySchema = {
  page: { type: 'number', integer: true, min: 1 },
  limit: { type: 'number', integer: true, min: 1, max: 50 },
  actorId: { type: 'objectId' },
  action: { type: 'string', maxLength: 60 },
  entityType: { type: 'string', maxLength: 40 },
  entityId: { type: 'string', maxLength: 40 },
  from: { type: 'date' },
  to: { type: 'date' },
};