import { api } from '../../lib/api';

export async function getMyProfile() {
    const { data } = await api.get('/students/me');
    return data.profile;
}

export async function saveMyProfile(values) {
    const { data } = await api.put('/students/me', values);
    return data.profile;
}

export async function uploadResume(file) {
    const form = new FormData();
    form.append('resume', file);
    const { data } = await api.post('/students/me/resume', form);
    return data.profile;
}

export async function downloadResume(fileName) {
    const blob = await api.blob('/students/me/resume');
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName || 'resume';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
}