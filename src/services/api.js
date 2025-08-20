import axios from 'axios';

// ganti baseURL sesuai backend
const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/';

const api = axios.create({
  baseURL,
  headers: { 'Content-Type': 'application/json' },
  withCredentials: false, // kalau pakai httpOnly cookie: true
});

// simple token storage (localStorage) — catatan keamanan di bawah
const getLocalAccessToken = () => localStorage.getItem('access_token');
const getLocalRefreshToken = () => localStorage.getItem('refresh_token');
const setLocalTokens = (access, refresh) => {
  localStorage.setItem('access_token', access);
  localStorage.setItem('refresh_token', refresh);
};
const removeLocalTokens = () => {
  localStorage.removeItem('access_token');
  localStorage.removeItem('refresh_token');
};

// attach access token to each request
api.interceptors.request.use((config) => {
  const token = getLocalAccessToken();
  if (token) config.headers['Authorization'] = 'Bearer ' + token;
  return config;
}, (error) => Promise.reject(error));

// response interceptor to handle 401 and try refresh
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  })
  failedQueue = [];
};

api.interceptors.response.use(response => response, async error => {
  const originalRequest = error.config;
  if (error.response && error.response.status === 401 && !originalRequest._retry) {
    // try refresh
    if (isRefreshing) {
      return new Promise(function(resolve, reject) {
        failedQueue.push({resolve, reject});
      }).then(token => {
        originalRequest.headers['Authorization'] = 'Bearer ' + token;
        return api(originalRequest);
      }).catch(err => Promise.reject(err));
    }
    originalRequest._retry = true;
    isRefreshing = true;
    const refreshToken = getLocalRefreshToken();
    if (!refreshToken) {
      removeLocalTokens();
      return Promise.reject(error);
    }
    try {
      const resp = await axios.post(baseURL + 'token/refresh/', { refresh: refreshToken });
      const newAccess = resp.data.access;
      setLocalTokens(newAccess, refreshToken); // keep same refresh or update if backend rotates
      api.defaults.headers.common['Authorization'] = 'Bearer ' + newAccess;
      processQueue(null, newAccess);
      isRefreshing = false;
      originalRequest.headers['Authorization'] = 'Bearer ' + newAccess;
      return api(originalRequest);
    } catch (err) {
      processQueue(err, null);
      isRefreshing = false;
      removeLocalTokens();
      return Promise.reject(err);
    }
  }
  return Promise.reject(error);
});

export {
  api,
  setLocalTokens,
  removeLocalTokens
};
