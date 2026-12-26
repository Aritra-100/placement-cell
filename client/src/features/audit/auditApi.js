import { api } from '../../lib/api';

export const listAudit = (query) => api.get('/audit', query);

export async function verifyAudit() {
  const { data } = await api.get('/audit/verify');
  return data;
}