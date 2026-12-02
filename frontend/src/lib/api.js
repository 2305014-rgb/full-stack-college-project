import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    // Check if this is an admin route
    const isAdminRoute = config.url?.includes('/admin/');
    const token = isAdminRoute 
      ? localStorage.getItem('adminToken')
      : localStorage.getItem('token');
    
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
      // If the 401 is from login/register itself, don't redirect the page.
      // Let the UI show the correct "Invalid email or password" message.
      const requestUrl = error.config?.url || '';
      const isAuthRequest =
        requestUrl.includes('/auth/login') ||
        requestUrl.includes('/auth/register') ||
        requestUrl.includes('/auth/send-otp') ||
        requestUrl.includes('/auth/verify-otp') ||
        requestUrl.includes('/auth/forgot-password') ||
        requestUrl.includes('/auth/reset-password') ||
        requestUrl.includes('/admin/auth/login');

      if (isAuthRequest) {
        return Promise.reject(error);
      }

      const isAdminRoute = error.config?.url?.includes('/admin/');
      if (isAdminRoute) {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('admin');
        if (window.location.pathname !== '/admin/login') {
          window.location.href = '/admin/login';
        }
      } else {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        if (!window.location.pathname.includes('/admin')) {
          window.location.href = '/';
        }
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  resetPassword: (data) => api.post('/auth/reset-password', data),
  sendOTP: (email) => api.post('/auth/send-otp', { email }),
  verifyOTP: (email, otpCode) => api.post('/auth/verify-otp', { email, otpCode }),
};

export const petsAPI = {
  getAll: (params) => api.get('/pets', { params }),
  getById: (id) => api.get(`/pets/${id}`),
  create: (data) => api.post('/pets', data),
  update: (id, data) => api.put(`/pets/${id}`, data),
  delete: (id) => api.delete(`/pets/${id}`),
};

export const servicesAPI = {
  getAll: (params) => api.get('/services', { params }),
  getById: (id) => api.get(`/services/${id}`),
  create: (data) => api.post('/services', data),
  update: (id, data) => api.put(`/services/${id}`, data),
  delete: (id) => api.delete(`/services/${id}`),
};

export const appointmentsAPI = {
  getAll: (params) => api.get('/appointments', { params }),
  create: (data) => api.post('/appointments', data),
  update: (id, data) => api.put(`/appointments/${id}`, data),
  cancel: (id) => api.patch(`/appointments/${id}/cancel`),
  reschedule: (id, data) => api.patch(`/appointments/${id}/reschedule`, data),
};

export const adoptionsAPI = {
  getAll: () => api.get('/adoptions'),
  create: (data) => api.post('/adoptions', data),
  update: (id, data) => api.put(`/adoptions/${id}`, data),
};

// Service bookings are now handled through appointments API

export const profilesAPI = {
  getMe: () => api.get('/profiles/me'),
  update: (data) => api.put('/profiles/me', data),
};

export const reviewsAPI = {
  getAll: () => api.get('/reviews'),
  create: (data) => api.post('/reviews', data),
  getMyReviews: () => api.get('/reviews/my-reviews'),
};

export const contactsAPI = {
  create: (data) => api.post('/contacts', data),
};

export const adminAuthAPI = {
  login: (data) => api.post('/admin/auth/login', data),
  getMe: () => api.get('/admin/auth/me'),
};

export const adminAPI = {
  getStats: () => api.get('/admin/stats'),
  getAllPets: () => api.get('/admin/pets'),
  createPet: (data) => api.post('/admin/pets', data),
  updatePet: (id, data) => api.put(`/admin/pets/${id}`, data),
  deletePet: (id) => api.delete(`/admin/pets/${id}`),
  getAllServices: () => api.get('/admin/services'),
  createService: (data) => api.post('/admin/services', data),
  updateService: (id, data) => api.put(`/admin/services/${id}`, data),
  deleteService: (id) => api.delete(`/admin/services/${id}`),
  getOverview: () => api.get('/admin/dashboard/overview'),
  getUsers: () => api.get('/admin/users'),
  blockUser: (id, blocked) => api.put(`/admin/users/${id}/block`, { blocked }),
  getAppointments: (params) => api.get('/admin/appointments', { params }),
  updateAppointment: (id, data) => api.put(`/admin/appointments/${id}`, data),
  // Service bookings are now handled through appointments endpoint
  getAdoptions: (params) => api.get('/admin/adoptions', { params }),
  updateAdoption: (id, data) => api.put(`/admin/adoptions/${id}`, data),
  getContacts: (params) => api.get('/admin/contacts', { params }),
  updateContact: (id, data) => api.put(`/admin/contacts/${id}`, data),
  deleteContact: (id) => api.delete(`/admin/contacts/${id}`),
};

export default api;

