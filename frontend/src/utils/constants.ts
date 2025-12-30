export const APP_NAME = 'Attendance System';

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
  CHECK_IN: '/check-in',
  MY_ATTENDANCE: '/my-attendance',
  EMPLOYEES: '/employees',
  EMPLOYEE_FORM: '/employees/form',
  ATTENDANCE_MONITORING: '/attendance-monitoring',
} as const;

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    PROFILE: '/auth/profile',
    LOGOUT: '/auth/logout',
  },
  EMPLOYEES: {
    BASE: '/employees',
    SEARCH: '/employees/search',
  },
  ATTENDANCES: {
    BASE: '/attendances',
    CHECK_IN: '/attendances/check-in',
    CHECK_OUT: '/attendances/:id/check-out',
    MY: '/attendances/my',
    REPORT: '/attendances/report',
  },
  FILES: {
    UPLOAD: '/files/upload',
    UPLOAD_MULTIPLE: '/files/upload-multiple',
  },
} as const;

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  PAGE_SIZE_OPTIONS: [10, 20, 50, 100],
} as const;

export const FILE_UPLOAD = {
  MAX_SIZE_MB: 5,
  ALLOWED_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'],
  ALLOWED_EXTENSIONS: ['.jpg', '.jpeg', '.png', '.gif'],
} as const;

export const STATUS_COLORS = {
  present: 'bg-green-100 text-green-800',
  late: 'bg-yellow-100 text-yellow-800',
  absent: 'bg-red-100 text-red-800',
  active: 'bg-green-100 text-green-800',
  inactive: 'bg-gray-100 text-gray-800',
  resigned: 'bg-red-100 text-red-800',
} as const;
