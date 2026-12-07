export const batchQuerySchema = {
  batch: { type: 'number', integer: true, min: 2000, max: 2100 },
};
 
export const topCompaniesQuerySchema = {
  limit: { type: 'number', integer: true, min: 1, max: 20, default: 5 },
};