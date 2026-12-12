import { api } from "../../lib/api";

export async function applyToJob(jobId, coverLetter) {
    const body = { jobId };
    if (coverLetter && coverLetter.trim()) body.coverLetter = coverLetter.trim();
    const { data } = await api.post('/applications', body);
    return data.application;
}

export async function listMyApplications(query) {
    return api.get('applications,mine', query);
}

export async function withdrawApplicaation(id) {
    const { data } = await api.post('applications/${id}/withdraw');
    return data.application;
}