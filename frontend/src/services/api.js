import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error.response?.data || error.message);
  }
);

// Issues API
export const issuesAPI = {
  getAll: (params) => api.get('/issues', { params }),
  getById: (id) => api.get(`/issues/${id}`),
  create: (formData) => api.post('/issues', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  getMyIssues: () => api.get('/issues/my-issues'),
  upvote: (id) => api.post(`/issues/${id}/upvote`),
  addComment: (id, comment) => api.post(`/issues/${id}/comment`, { comment }),
  getNearby: (params) => api.get('/issues/nearby', { params })
};

// Admin API
export const adminAPI = {
  getDashboard: () => api.get('/admin/dashboard'),
  updateStatus: (id, status, comment) => api.put(`/admin/issues/${id}/status`, { status, comment }),
  assignIssue: (id, data) => api.put(`/admin/issues/${id}/assign`, data),
  deleteIssue: (id) => api.delete(`/admin/issues/${id}`),
  getUsers: (params) => api.get('/admin/users', { params })
};

// Analytics API
export const analyticsAPI = {
  getStatistics: () => api.get('/analytics/statistics'),
  getHeatmap: () => api.get('/analytics/heatmap'),
  getTrends: () => api.get('/analytics/trends'),
  getCategoryDistribution: () => api.get('/analytics/category-distribution'),
  getResolutionTime: () => api.get('/analytics/resolution-time')
};

export default api;