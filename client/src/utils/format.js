export const formatMoney = (value) => `PKR ${Number(value || 0).toLocaleString('en-PK')}`;

export const formatMoneyShort = (value) => {
  const amount = Number(value || 0);
  if (amount >= 1000000) return `PKR ${(amount / 1000000).toFixed(amount % 1000000 === 0 ? 0 : 1)}m`;
  if (amount >= 1000) return `PKR ${(amount / 1000).toFixed(amount % 1000 === 0 ? 0 : 1)}k`;
  return `PKR ${amount.toLocaleString('en-PK')}`;
};

export const formatDate = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const formatDateShort = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
};

export const formatDateTime = (value) => {
  if (!value) return '—';
  return new Date(value).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const formatDateRange = (start, end) => {
  if (!start || !end) return '—';
  return `${formatDateShort(start)} → ${formatDate(end)}`;
};

export const toInputDate = (date) => {
  const d = date instanceof Date ? date : new Date(date);
  const year = d.getUTCFullYear();
  const month = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const todayInput = () => toInputDate(new Date());

export const addDaysInput = (days) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  return toInputDate(d);
};

export const nightsBetween = (start, end) => {
  if (!start || !end) return 0;
  const diff = new Date(`${end}T00:00:00Z`) - new Date(`${start}T00:00:00Z`);
  return Math.max(0, Math.round(diff / 86400000));
};

export const initials = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'GH';

export const titleCase = (value = '') =>
  String(value)
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());

export const slugify = (value = '') =>
  String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

export const statusTone = (status = '') => {
  const map = {
    'Pending Confirmation': 'pending',
    Pending: 'pending',
    Confirmed: 'confirmed',
    Completed: 'completed',
    Cancelled: 'cancelled',
    Rejected: 'rejected',
    new: 'new',
    'in-progress': 'progress',
    resolved: 'resolved',
    active: 'confirmed',
    disabled: 'cancelled',
  };
  return map[status] || 'neutral';
};

export const statusLabel = (status = '') => (status === 'Pending Confirmation' ? 'Pending' : titleCase(status));

export const fileSize = (bytes) => {
  if (!bytes) return '0 KB';
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.ceil(bytes / 1024)} KB`;
};
