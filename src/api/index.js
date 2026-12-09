import { djangoApi, laravelApi } from './client';

const unwrap = (response) => response.data;

export const authApi = {
  login: (credentials) => laravelApi.post('/auth/login', credentials).then(unwrap),
  register: (payload) => laravelApi.post('/auth/register', payload).then(unwrap),
  logout: () => laravelApi.post('/auth/logout').then(unwrap),
};

export const projectApi = {
  list: (params) => laravelApi.get('/projects', { params }).then(unwrap),
  get: (id) => laravelApi.get(`/projects/${id}`).then(unwrap),
  create: (payload) => laravelApi.post('/projects', payload).then(unwrap),
  update: (id, payload) => laravelApi.put(`/projects/${id}`, payload).then(unwrap),
  remove: (id) => laravelApi.delete(`/projects/${id}`).then(unwrap),
};

export const taskApi = {
  list: (params) => laravelApi.get('/tasks', { params }).then(unwrap),
  create: (payload) => laravelApi.post('/tasks', payload).then(unwrap),

  updateStatus: (id, status) => djangoApi.patch(`/tasks/${id}/status`, { status }).then(unwrap),
  close: (id) => djangoApi.post(`/tasks/${id}/close`).then(unwrap),
  closeOverdue: (projectId) => djangoApi.post('/tasks/close-overdue', { project_id: projectId }).then(unwrap),
  syncOverdue: () =>
    djangoApi
      .post('/overdue/sync')
      .then((response) => response.data.data.marked_overdue)
      .catch(() => 0),
};

export const userApi = {
  list: (params) => laravelApi.get('/users', { params }).then(unwrap),
  create: (payload) => laravelApi.post('/users', payload).then(unwrap),
};

export const profileApi = {
  update: (payload) => laravelApi.put('/profile', payload).then(unwrap),
  updatePassword: (payload) => laravelApi.put('/profile/password', payload).then(unwrap),
};
