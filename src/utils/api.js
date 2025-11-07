import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8080/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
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

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// API endpoints
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (userData) => api.put('/auth/profile', userData),
};

export const slotsAPI = {
  getAll: (params) => api.get('/slots', { params }),
  getAvailable: (params) => api.get('/slots/available', { params }),
  getByZone: (zone, params) => api.get(`/slots/zones/${zone}`, { params }),
  getById: (id) => api.get(`/slots/${id}`),
  updateStatus: (id, data) => api.put(`/slots/${id}/status`, data),
  initialize: (data) => api.post('/slots/initialize', data),
  getStatistics: () => api.get('/slots/statistics'),
};

export const bookingsAPI = {
  create: (bookingData) => api.post('/bookings', bookingData),
  getMyBookings: (params) => api.get('/bookings/my-bookings', { params }),
  getById: (id) => api.get(`/bookings/${id}`),
  cancel: (id, data) => api.put(`/bookings/${id}/cancel`, data),
  getAll: (params) => api.get('/bookings/admin/all', { params }),
  getStatistics: () => api.get('/bookings/admin/statistics'),
};

export const cancellationsAPI = {
  getMyCancellations: (params) => api.get('/cancellations/my-cancellations', { params }),
  getAll: (params) => api.get('/cancellations/admin/all', { params }),
  getStatistics: (params) => api.get('/cancellations/admin/statistics', { params }),
  getRevenue: (params) => api.get('/cancellations/admin/revenue', { params }),
  getById: (id) => api.get(`/cancellations/${id}`),
};

export const reportsAPI = {
  create: (reportData) => api.post('/reports', reportData),
  getMyReports: (params) => api.get('/reports/my-reports', { params }),
  getAll: (params) => api.get('/reports/admin/all', { params }),
  updateStatus: (id, data) => api.put(`/reports/${id}/status`, data),
  getStatistics: () => api.get('/reports/admin/statistics'),
  getById: (id) => api.get(`/reports/${id}`),
};

export const notificationsAPI = {
  getAll: (params) => api.get('/notifications', { params }),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/mark-all-read'),
  delete: (id) => api.delete(`/notifications/${id}`),
  getRecent: () => api.get('/notifications/recent'),
  getTypes: () => api.get('/notifications/types'),
};

export const adminAPI = {
  getDashboardStats: () => api.get('/admin/dashboard-stats'),
  getRevenue: (params) => api.get('/admin/revenue', { params }),
  simulateSlots: (data) => api.post('/admin/simulate-slots', data),
  getUsers: (params) => api.get('/admin/users', { params }),
  updateUserStatus: (id, data) => api.put(`/admin/users/${id}/status`, data),
  getSystemHealth: () => api.get('/admin/system-health'),
};

export const uploadAPI = {
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return api.post('/upload/image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
};

export default api;
