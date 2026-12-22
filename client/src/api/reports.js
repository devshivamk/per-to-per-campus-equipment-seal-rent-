import api from './axios';
export const createReport = (data) => api.post('/reports', data);
export const getMyReports = () => api.get('/reports/mine');
