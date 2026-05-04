import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api'
});

api.interceptors.request.use(async (config) => {
  if (import.meta.env.VITE_AUTH_ENABLED === 'true') {
    const { auth } = await import('../config/firebase');
    if (auth.currentUser) {
      const token = await auth.currentUser.getIdToken();
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  return config;
});

export const unwrap = (promise) => promise.then((res) => res.data.data);

export default api;