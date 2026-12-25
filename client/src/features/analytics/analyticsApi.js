import { api } from '../../lib/api';

const get = async (path, query) => (await api.get(path, query)).data;

export const getPlacements = (batch) => get('/analytics/placements', { batch });
export const getDepartments = (batch) => get('/analytics/departments', { batch });
export const getApplicationStats = () => get('/analytics/applications');
export const getTopCompanies = (limit = 5) => get('/analytics/top-companies', { limit });