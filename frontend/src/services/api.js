import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || '/api',
    headers: {
        'Content-Type': 'application/json'
    }
});

// Add token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Handle auth errors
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

// Auth API
export const authAPI = {
    login: (email, password) => api.post('/auth/login', { email, password }),
    register: (email, password, name) => api.post('/auth/register', { email, password, name }),
    me: () => api.get('/auth/me')
};

// Jobs API
export const jobsAPI = {
    getJobs: (params) => api.get('/jobs', { params }),
    getMatches: () => api.get('/jobs/matches'),
    getJob: (id) => api.get(`/jobs/${id}`)
};

// Resume API
export const resumeAPI = {
    upload: (formData) => api.post('/resume/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
    }),
    get: () => api.get('/resume'),
    delete: () => api.delete('/resume')
};

// Applications API
export const applicationsAPI = {
    getAll: () => api.get('/applications'),
    create: (data) => api.post('/applications', data),
    update: (id, data) => api.patch(`/applications/${id}`, data),
    delete: (id) => api.delete(`/applications/${id}`),
    getStats: () => api.get('/applications/stats')
};

// Assistant API
export const assistantAPI = {
    chat: (message, conversationHistory = []) =>
        api.post('/assistant/chat', { message, conversationHistory }),
    getCapabilities: () => api.get('/assistant/capabilities')
};

export default api;
