import axios from 'axios';

const STORAGE_KEY = 'task-manager.session';

export const session = {
  get() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY));
    } catch {
      return null;
    }
  },
  set(value) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  },
  clear() {
    localStorage.removeItem(STORAGE_KEY);
  },
};

function createClient(baseURL) {
  const client = axios.create({
    baseURL,
    timeout: 20000,
    headers: { Accept: 'application/json' },
  });

  client.interceptors.request.use((config) => {
    const token = session.get()?.token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  client.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response?.status === 401 && session.get()) {
        session.clear();
        window.dispatchEvent(new Event('session:expired'));
      }
      return Promise.reject(error);
    },
  );

  return client;
}

// Laravel handles auth, projects and tasks; Django handles task status changes.
export const laravelApi = createClient(import.meta.env.VITE_LARAVEL_API_URL || 'http://localhost:8000/api');
export const djangoApi = createClient(import.meta.env.VITE_DJANGO_API_URL || 'http://localhost:8001/api');

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (!error?.response) {
    return error?.code === 'ECONNABORTED'
      ? 'The server is taking too long to respond.'
      : 'Unable to reach the server. Check your connection.';
  }
  return error.response.data?.message || fallback;
}

export function getFieldErrors(error) {
  return error?.response?.status === 422 ? (error.response.data?.errors ?? {}) : {};
}
