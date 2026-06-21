import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env?.VITE_API_BASE_URL || 'http://localhost:8080',
});

// Request Interceptor: Attach JWT Token securely
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('voca_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Safe session guard
api.interceptors.response.use(
  (response) => response, 
  (error) => {
    if (error.response && error.response.status === 401) {
      // 1. Skip if it is an upvote rule restriction error
      if (error.response.data && error.response.data.message && error.response.data.message.includes("upvote")) {
         return Promise.reject(error);
      }
      
      // 2. CRITICAL FIX: If it's the initialization endpoint check, do NOT force redirect here!
      // Let AuthContext handle it cleanly via its catch block.
      if (error.config && error.config.url && error.config.url.includes('/api/users/me')) {
        return Promise.reject(error);
      }

      console.warn("Session truly expired. Redirecting to login...");
      localStorage.removeItem('voca_token');
      localStorage.removeItem('voca_user');
      window.location.href = '/login';
    }
    
    return Promise.reject(error);
  }
);

export default api;