// API Constants
export const API_VERSION = 'v1';
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

// Authentication
export const JWT_EXPIRY = '15m';
export const REFRESH_TOKEN_EXPIRY = '7d';
export const SESSION_EXPIRY = 24 * 60 * 60 * 1000; // 24 hours

// Rate Limiting
export const RATE_LIMIT_WINDOW = 15 * 60 * 1000; // 15 minutes
export const RATE_LIMIT_MAX_REQUESTS = 100;
export const ADMIN_RATE_LIMIT_MAX_REQUESTS = 1000;

// File Upload
export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
export const ALLOWED_FILE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'application/pdf',
  'text/plain',
  'text/csv',
  'application/json',
  'application/xml',
];

// Security
export const PASSWORD_MIN_LENGTH = 12;
export const PASSWORD_REQUIREMENTS = {
  minLength: PASSWORD_MIN_LENGTH,
  requireUppercase: true,
  requireLowercase: true,
  requireNumbers: true,
  requireSpecialChars: true,
};

// Asset Types
export const ASSET_TYPES = {
  SERVER: 'SERVER',
  WORKSTATION: 'WORKSTATION',
  LAPTOP: 'LAPTOP',
  MOBILE_DEVICE: 'MOBILE_DEVICE',
  NETWORK_DEVICE: 'NETWORK_DEVICE',
  STORAGE_DEVICE: 'STORAGE_DEVICE',
  VIRTUAL_MACHINE: 'VIRTUAL_MACHINE',
  CONTAINER: 'CONTAINER',
  APPLICATION: 'APPLICATION',
  DATABASE: 'DATABASE',
  SERVICE: 'SERVICE',
} as const;

// Asset Statuses
export const ASSET_STATUSES = {
  PROCURED: 'PROCURED',
  IN_SERVICE: 'IN_SERVICE',
  MAINTENANCE: 'MAINTENANCE',
  RETIRED: 'RETIRED',
  LOST: 'LOST',
  STOLEN: 'STOLEN',
} as const;

// User Roles
export const USER_ROLES = {
  SUPER_ADMIN: 'SUPER_ADMIN',
  ORG_ADMIN: 'ORG_ADMIN',
  SITE_ADMIN: 'SITE_ADMIN',
  AUDITOR: 'AUDITOR',
  READ_ONLY: 'READ_ONLY',
  SECRETS_ADMIN: 'SECRETS_ADMIN',
} as const;

// Secret Types
export const SECRET_TYPES = {
  LOGIN: 'LOGIN',
  SSH_KEY: 'SSH_KEY',
  API_TOKEN: 'API_TOKEN',
  CERTIFICATE: 'CERTIFICATE',
  DATABASE_PASSWORD: 'DATABASE_PASSWORD',
  ENCRYPTION_KEY: 'ENCRYPTION_KEY',
} as const;

// Script Types
export const SCRIPT_TYPES = {
  POWERSHELL: 'POWERSHELL',
  BASH: 'BASH',
  PYTHON: 'PYTHON',
  ANSIBLE: 'ANSIBLE',
  TERRAFORM: 'TERRAFORM',
} as const;

// Compliance Frameworks
export const COMPLIANCE_FRAMEWORKS = {
  CIS: 'CIS',
  NIST: 'NIST',
  ISO27001: 'ISO27001',
  SOC2: 'SOC2',
  GDPR: 'GDPR',
  HIPAA: 'HIPAA',
} as const;

// Alert Severities
export const ALERT_SEVERITIES = {
  INFO: 'INFO',
  WARNING: 'WARNING',
  ERROR: 'ERROR',
  CRITICAL: 'CRITICAL',
} as const;

// Request Types
export const REQUEST_TYPES = {
  CHANGE: 'CHANGE',
  INCIDENT: 'INCIDENT',
  SERVICE_REQUEST: 'SERVICE_REQUEST',
  ACCESS_REQUEST: 'ACCESS_REQUEST',
} as const;

// Request Priorities
export const REQUEST_PRIORITIES = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  URGENT: 'URGENT',
} as const;

// Request Statuses
export const REQUEST_STATUSES = {
  DRAFT: 'DRAFT',
  SUBMITTED: 'SUBMITTED',
  IN_REVIEW: 'IN_REVIEW',
  APPROVED: 'APPROVED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  REJECTED: 'REJECTED',
} as const;

// Audit Actions
export const AUDIT_ACTIONS = {
  CREATE: 'CREATE',
  READ: 'READ',
  UPDATE: 'UPDATE',
  DELETE: 'DELETE',
  LOGIN: 'LOGIN',
  LOGOUT: 'LOGOUT',
  EXPORT: 'EXPORT',
  IMPORT: 'IMPORT',
} as const;

// Environment
export const ENVIRONMENTS = {
  DEVELOPMENT: 'development',
  STAGING: 'staging',
  PRODUCTION: 'production',
} as const;

// Database
export const DATABASE_CONSTRAINTS = {
  MAX_STRING_LENGTH: 255,
  MAX_TEXT_LENGTH: 65535,
  MAX_JSON_LENGTH: 16777215,
} as const;

// Cache Keys
export const CACHE_KEYS = {
  USER_PROFILE: 'user:profile:',
  ORGANIZATION: 'org:',
  ASSET: 'asset:',
  POLICY: 'policy:',
  SECRET_COLLECTION: 'secret:collection:',
} as const;

// WebSocket Events
export const WEBSOCKET_EVENTS = {
  ALERT_CREATED: 'alert:created',
  ALERT_UPDATED: 'alert:updated',
  SCRIPT_EXECUTION_UPDATED: 'script:execution:updated',
  ASSET_UPDATED: 'asset:updated',
  USER_ACTIVITY: 'user:activity',
} as const;

// Integration Types
export const INTEGRATION_TYPES = {
  AZURE_AD: 'azure_ad',
  INTUNE: 'intune',
  DEFENDER: 'defender',
  JAMF: 'jamf',
  CROWDSTRIKE: 'crowdstrike',
  JIRA: 'jira',
  SERVICENOW: 'servicenow',
  SLACK: 'slack',
  TEAMS: 'teams',
  PAGERDUTY: 'pagerduty',
} as const;

// Default Settings
export const DEFAULT_ORGANIZATION_SETTINGS = {
  allowGuestAccess: false,
  requireMFA: true,
  sessionTimeout: 24 * 60 * 60, // 24 hours in seconds
  maxLoginAttempts: 5,
  lockoutDuration: 15 * 60, // 15 minutes in seconds
  passwordExpiryDays: 90,
  auditLogRetentionDays: 365,
} as const;

// Feature Flags
export const FEATURE_FLAGS = {
  SECRETS_VAULT: 'secrets_vault',
  AUTOMATION_HUB: 'automation_hub',
  COMPLIANCE_MODULE: 'compliance_module',
  ADVANCED_REPORTING: 'advanced_reporting',
  SSO_INTEGRATION: 'sso_integration',
} as const;
