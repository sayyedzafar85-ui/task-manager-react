export const TASK_STATUSES = {
  TODO: { label: 'To Do', color: 'default' },
  IN_PROGRESS: { label: 'In Progress', color: 'processing' },
  DONE: { label: 'Done', color: 'success' },
  OVERDUE: { label: 'Overdue', color: 'error' },
  CLOSED: { label: 'Closed', color: 'purple' },
};

export const TASK_PRIORITIES = {
  LOW: { label: 'Low', color: 'green' },
  MEDIUM: { label: 'Medium', color: 'gold' },
  HIGH: { label: 'High', color: 'red' },
};

// Matches the transitions allowed by the Django service.
export const NEXT_STATUSES = {
  TODO: ['IN_PROGRESS', 'DONE'],
  IN_PROGRESS: ['TODO', 'DONE'],
  DONE: ['TODO', 'IN_PROGRESS'],
  OVERDUE: [],
  CLOSED: [],
};

export const ROLES = {
  USER: { label: 'User', color: 'default' },
  ADMIN: { label: 'Admin', color: 'geekblue' },
};

export const statusOptions = Object.entries(TASK_STATUSES).map(([value, { label }]) => ({ value, label }));
export const priorityOptions = Object.entries(TASK_PRIORITIES).map(([value, { label }]) => ({ value, label }));
export const roleOptions = Object.entries(ROLES).map(([value, { label }]) => ({ value, label }));

export const DEMO_ACCOUNTS = {
  admin: { email: 'admin@taskmanager.test', password: 'Admin@12345' },
  user: { email: 'john@taskmanager.test', password: 'User@12345' },
};
