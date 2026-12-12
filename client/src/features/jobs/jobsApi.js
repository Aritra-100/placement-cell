import { api } from "../../lib/api";

export async function listOpenJobs(query) {
    return api.get('/jobs/open', query);
}

export async function getJob(id) {
    const { data } = await api.get(`/jobs/${id}`);
    return data.job;
}

export async function checkEligibility(jobId) {
    const { data } = await api.get(`/eligibility/jobs/${jobId}`);
    return data;
}