import { api,setAccessToken } from "../../lib/api";

export async function login({email, password}) {
    const { data } = await api.post('/auth/login', { email, password }, { auth: false });
    setAccessToken(data.accessToken);
    return data.user;
}

export async function register({ name, email, password, role }) {
    const { data } = await api.post('/auth/register', { name, email, password, role }, { auth: false });
    return data.user;
}

export async function fetchMe() {
    const { data } = await api.get('/auth/me');
    return data.user;
}

export async function logout() {
    try {
        await api.post('/auth/logout', undefined, { auth: false });
    }
    finally {
        setAccessToken(null);
    }
}