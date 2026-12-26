import { api } from '../../lib/api';

export async function getDashboard() {
  const { data } = await api.get('/admin/dashboard');
  return data;
}

// company
export const listCompanies = (query) => api.get('/company', query); // { data, meta }

export async function reviewCompany(id, status, note) {
  const body = { status };
  if (note && note.trim()) body.note = note.trim();
  const { data } = await api.patch(`/company/${id}/approval`, body);
  return data.company;
}

// jobs
export const listAllJobs = (query) => api.get('/jobs', query);

export async function reviewJob(id, status, note) {
  const body = { status };
  if (note && note.trim()) body.note = note.trim();
  const { data } = await api.patch(`/jobs/${id}/approval`, body);
  return data.job;
}

// students
export const listStudents = (query) => api.get('/students', query);

export async function getStudent(id) {
  const { data } = await api.get(`/students/${id}`);
  return data.profile;
}

export async function verifyStudent(id, status, remarks) {
  const body = { status };
  if (remarks && remarks.trim()) body.remarks = remarks.trim();
  const { data } = await api.patch(`/students/${id}/verification`, body);
  return data.profile;
}

export async function setPlacementStatus(id, placementStatus) {
  const { data } = await api.patch(`/students/${id}/placement-status`, { placementStatus });
  return data.profile;
}

export async function downloadStudentResume(id, fileName) {
  const blob = await api.blob(`/students/${id}/resume`);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName || 'resume';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}