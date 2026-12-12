import { api } from "../../lib/api";

export async function getMyRecruiterProfile() {
  try {
    const { data } = await api.get('/recruiters/me');
    return data;
  } catch (err) {
    if (err.status === 404) return null;
    throw err;
  }
}

export async function createRecruiterProfile(values) {
    const { data } = await api.post('/recruiters/me', values);
    return data;
}

// Jobs available in company
export function listMyJobs(query) {
    return api.get('/jobs/mine', query);
}

export async function createJob(values) {
    const { data } = await api.post('/jobs', values);
    return data.job;
}

export async function updateJob(id, values) {
    const { data } = await api.patch(`/jobs/${id}`, values);
    return data.job;
}

export async function closeJob(id) {
    const { data } = await api.post(`/jobs/${id}/close`);
    return data.job;
}

// For applicants

export function listApplicants(jobId, query) {
    return api.get(`/applications/job/${jobId}`, query);
}

export async function setApplicationStatus(id, status, note) {
    const body = { status };
    if (note && note.trim()) body.note = note.trim();
    const { data } = await api.patch(`/applications/${id}/status`, body);
    return data.application;
}