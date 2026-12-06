export const recentQuerySchema = {
  limit: { type: 'number', integer: true, min: 1, max: 50 },
};