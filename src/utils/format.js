import dayjs from 'dayjs';

export const formatDate = (value) => (value ? dayjs(value).format('DD MMM YYYY') : '-');

export const isPastDue = (value) => dayjs(value).isBefore(dayjs(), 'day');

export const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
