import { api } from '../../lib/api';

export const listAnnouncements = (query) => api.get('/announcements', query);

export async function getAnnouncement(id) {
    const { data } = await api.get(`/announcements/${id}`);
    return data.announcement;
}

export async function createAnnouncement(values) {
    const { data } = api.post('/announcements', values);
    return data.announcement;
}

export async function updateAnnouncement(id, values) {
    const { data } = await api.post(`/announcements/${id}`, values);
    return data.announcement;
}

export async function archiveAnnouncement(id) {
    const { data } = await api.delete(`/announcements/${id}`);
    return data.announcement;
}