export const jobParamSchema = { jobId: { type: 'objectId', required: true } };

export const shortlistOneSchema = {
  applicationId: { type: 'objectId', required: true },
  remarks: { type: 'string', maxLength: 300 },
};

export const shortlistBulkSchema = {
  applicationIds: { type: 'array', items: 'objectId', required: true, maxItems: 50 },
  remarks: { type: 'string', maxLength: 300 },
};

export const listQuerySchema = {
  page: { type: 'number', integer: true, min: 1 },
  limit: { type: 'number', integer: true, min: 1, max: 50 },
};