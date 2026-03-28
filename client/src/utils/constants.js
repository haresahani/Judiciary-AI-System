// API endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    ME: '/auth/me'
  },
  CASES: {
    LIST: '/cases',
    CREATE: '/cases',
    DETAIL: (id) => `/cases/${id}`,
    RESPOND: (id) => `/cases/${id}/respond`,
    ACCEPT: (id) => `/cases/${id}/accept`,
    ESCALATE: (id) => `/cases/${id}/escalate`,
    ADMIN_CASES: '/api/admin/cases'
  },
  AI: {
    ANALYZE_CASE: '/ai/analyze-case',
    STATUS: '/ai/status'
  },
  HEALTH: '/health'
}

// Case statuses
export const CASE_STATUSES = {
  CREATED: 'CREATED',
  AI_ANALYSIS: 'AI_ANALYSIS',
  RESPONSE_PENDING: 'RESPONSE_PENDING',
  UNDER_REVIEW: 'UNDER_REVIEW',
  RESOLVED: 'RESOLVED',
  ESCALATED: 'ESCALATED'
}

// Dispute types
export const DISPUTE_TYPES = {
  CONSUMER_DISPUTE: 'CONSUMER_DISPUTE',
  PROPERTY_DISPUTE: 'PROPERTY_DISPUTE',
  EMPLOYMENT_DISPUTE: 'EMPLOYMENT_DISPUTE',
  CONTRACT_DISPUTE: 'CONTRACT_DISPUTE',
  FAMILY_DISPUTE: 'FAMILY_DISPUTE',
  FINANCIAL_DISPUTE: 'FINANCIAL_DISPUTE',
  OTHER: 'OTHER'
}

// User roles
export const USER_ROLES = {
  USER: 'USER',
  ADMIN: 'ADMIN'
}

// File upload limits
export const FILE_LIMITS = {
  MAX_SIZE: 5 * 1024 * 1024, // 5MB
  MAX_FILES_EVIDENCE: 5,
  MAX_FILES_RESPONSE: 3,
  ALLOWED_TYPES: [
    'image/jpeg',
    'image/png', 
    'image/gif',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain'
  ]
}

// UI constants
export const UI_CONSTANTS = {
  PAGINATION: {
    DEFAULT_LIMIT: 10,
    MAX_LIMIT: 50
  },
  VALIDATION: {
    MIN_PASSWORD_LENGTH: 6,
    MAX_DESCRIPTION_LENGTH: 5000,
    MOBILE_REGEX: /^[6-9]\d{9}$/,
    EMAIL_REGEX: /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/
  }
}

// Status badge classes
export const STATUS_BADGE_CLASSES = {
  [CASE_STATUSES.CREATED]: 'status-created',
  [CASE_STATUSES.AI_ANALYSIS]: 'status-ai-analysis',
  [CASE_STATUSES.RESPONSE_PENDING]: 'status-response-pending',
  [CASE_STATUSES.UNDER_REVIEW]: 'status-under-review',
  [CASE_STATUSES.RESOLVED]: 'status-resolved',
  [CASE_STATUSES.ESCALATED]: 'status-escalated'
}

// Dispute type colors
export const DISPUTE_TYPE_COLORS = {
  [DISPUTE_TYPES.CONSUMER_DISPUTE]: 'text-blue-600',
  [DISPUTE_TYPES.PROPERTY_DISPUTE]: 'text-green-600',
  [DISPUTE_TYPES.EMPLOYMENT_DISPUTE]: 'text-purple-600',
  [DISPUTE_TYPES.CONTRACT_DISPUTE]: 'text-orange-600',
  [DISPUTE_TYPES.FAMILY_DISPUTE]: 'text-pink-600',
  [DISPUTE_TYPES.FINANCIAL_DISPUTE]: 'text-red-600',
  [DISPUTE_TYPES.OTHER]: 'text-gray-600'
}
