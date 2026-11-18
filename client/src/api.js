import axios from 'axios';

export const API_BASE = import.meta.env.VITE_API_URL || '/api';

const API = axios.create({
  baseURL: API_BASE,
  withCredentials: true,
  timeout: 20000,
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if (status === 401) {
      window.dispatchEvent(new CustomEvent('gh:unauthorized'));
    }
    return Promise.reject(error);
  }
);

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data) {
    const { errors, message } = error.response.data;
    if (Array.isArray(errors) && errors.length) {
      return errors.map((item) => item.message).join('. ');
    }
    if (message) return message;
  }
  if (error?.code === 'ECONNABORTED') return 'The request took too long. Check your connection and try again.';
  if (!error?.response) return 'We could not reach the hotel server. Check your connection.';
  return fallback;
}

export function getFieldErrors(error) {
  const list = error?.response?.data?.errors;
  if (!Array.isArray(list)) return {};
  return list.reduce((acc, item) => {
    if (item.field && !acc[item.field]) acc[item.field] = item.message;
    return acc;
  }, {});
}

export function absoluteApiUrl(path) {
  if (!path) return path;
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_BASE}${path.startsWith('/') ? '' : '/'}${path}`;
}

export default API;
