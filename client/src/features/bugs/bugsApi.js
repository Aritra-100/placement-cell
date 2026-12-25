import { api } from '../../lib/api';

export async function reportBug(values) {
  const { data } = await api.post('/bugs', values);
  return data.bug;
}

export const listMyBugs = (query) => api.get('/bugs/mine', query);
export const listAllBugs = (query) => api.get('/bugs', query);

export async function updateBug(id, values) {
  const { data } = await api.patch(`/bugs/${id}`, values);
  return data.bug;
}