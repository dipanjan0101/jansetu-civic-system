export const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
export const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000';

export const ISSUE_CATEGORIES = [
  'Pothole',
  'Garbage',
  'Streetlight',
  'Water Leakage',
  'Other'
];

export const ISSUE_STATUSES = [
  'Reported',
  'Assigned',
  'In Progress',
  'Resolved'
];

export const PRIORITY_LEVELS = [
  'Low',
  'Medium',
  'High',
  'Critical'
];

export const USER_ROLES = {
  CITIZEN: 'citizen',
  ADMIN: 'admin'
};

export const NOTIFICATION_TYPES = {
  INFO: 'info',
  SUCCESS: 'success',
  WARNING: 'warning',
  ERROR: 'error'
};

export const MAX_FILE_SIZE = 16 * 1024 * 1024; // 16MB
export const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'image/jpg', 'image/gif'];
export const MAX_IMAGES_PER_ISSUE = 5;

export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  PAGE_SIZE_OPTIONS: [10, 20, 50, 100]
};

export const MAP_CONFIG = {
  DEFAULT_CENTER: [22.5726, 88.3639], // Kolkata
  DEFAULT_ZOOM: 12,
  MAX_ZOOM: 18,
  MIN_ZOOM: 3
};

export const DEBOUNCE_DELAY = 500; // milliseconds

export const DATE_FORMAT = 'MMM dd, yyyy';
export const DATETIME_FORMAT = 'MMM dd, yyyy HH:mm';