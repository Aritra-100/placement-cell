import { api } from '../../lib/api';

export const listInterviews = (query) => api.get('/interviews', query);

export async function getInterview(id) {
  const { data } = await api.get(`/interviews/${id}`);
  return data.interview;
}

export async function createInterview(values) {
  const { data } = await api.post('/interviews', values);
  return data.interview;
}

export async function updateInterview(id, values) {
  const { data } = await api.patch(`/interviews/${id}`, values);
  return data.interview;
}

export async function cancelInterview(id) {
  const { data } = await api.post(`/interviews/${id}/cancel`);
  return data.interview;
}

export async function recordOutcome(id, result, feedback) {
  const body = { result };
  if (feedback && feedback.trim()) body.feedback = feedback.trim();
  const { data } = await api.post(`/interviews/${id}/outcome`, body);
  return data.interview;
}