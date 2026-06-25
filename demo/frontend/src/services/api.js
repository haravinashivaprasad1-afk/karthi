import axios from 'axios';

const API_URL = 'http://localhost:8080/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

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

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
};

export const accountAPI = {
  create: (data) => api.post('/accounts', data),
  getAll: () => api.get('/accounts'),
  getOne: (accountNumber) => api.get(`/accounts/${accountNumber}`),
  deposit: (data) => api.post('/accounts/deposit', data),
  withdraw: (data) => api.post('/accounts/withdraw', data),
};

export const transactionAPI = {
  transfer: (data) => api.post('/transactions/transfer', data),
  getAll: () => api.get('/transactions'),
};

export const adminAPI = {
  getAllUsers: () => api.get('/admin/users'),
  toggleUserStatus: (userId) => api.put(`/admin/users/${userId}/toggle-status`),
  updateUserRole: (userId, role) => api.put(`/admin/users/${userId}/role`, { role }),
  getAllAccounts: () => api.get('/admin/accounts'),
  toggleAccountStatus: (accountId) => api.put(`/admin/accounts/${accountId}/toggle-status`),
  getStats: () => api.get('/admin/stats'),
};

export default api;
