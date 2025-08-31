"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FEATURE_FLAGS = exports.DEFAULT_ORGANIZATION_SETTINGS = exports.INTEGRATION_TYPES = exports.WEBSOCKET_EVENTS = exports.CACHE_KEYS = exports.DATABASE_CONSTRAINTS = exports.ENVIRONMENTS = exports.AUDIT_ACTIONS = exports.REQUEST_STATUSES = exports.REQUEST_PRIORITIES = exports.REQUEST_TYPES = exports.ALERT_SEVERITIES = exports.COMPLIANCE_FRAMEWORKS = exports.SCRIPT_TYPES = exports.SECRET_TYPES = exports.USER_ROLES = exports.ASSET_STATUSES = exports.ASSET_TYPES = exports.PASSWORD_REQUIREMENTS = exports.PASSWORD_MIN_LENGTH = exports.ALLOWED_FILE_TYPES = exports.MAX_FILE_SIZE = exports.ADMIN_RATE_LIMIT_MAX_REQUESTS = exports.RATE_LIMIT_MAX_REQUESTS = exports.RATE_LIMIT_WINDOW = exports.SESSION_EXPIRY = exports.REFRESH_TOKEN_EXPIRY = exports.JWT_EXPIRY = exports.MAX_PAGE_SIZE = exports.DEFAULT_PAGE_SIZE = exports.API_VERSION = void 0;
// API Constants
exports.API_VERSION = 'v1';
exports.DEFAULT_PAGE_SIZE = 20;
exports.MAX_PAGE_SIZE = 100;
// Authentication
exports.JWT_EXPIRY = '15m';
exports.REFRESH_TOKEN_EXPIRY = '7d';
exports.SESSION_EXPIRY = 24 * 60 * 60 * 1000; // 24 hours
// Rate Limiting
exports.RATE_LIMIT_WINDOW = 15 * 60 * 1000; // 15 minutes
exports.RATE_LIMIT_MAX_REQUESTS = 100;
exports.ADMIN_RATE_LIMIT_MAX_REQUESTS = 1000;
// File Upload
exports.MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
exports.ALLOWED_FILE_TYPES = [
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
exports.PASSWORD_MIN_LENGTH = 12;
exports.PASSWORD_REQUIREMENTS = {
    minLength: exports.PASSWORD_MIN_LENGTH,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: true,
};
// Asset Types
exports.ASSET_TYPES = {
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
};
// Asset Statuses
exports.ASSET_STATUSES = {
    PROCURED: 'PROCURED',
    IN_SERVICE: 'IN_SERVICE',
    MAINTENANCE: 'MAINTENANCE',
    RETIRED: 'RETIRED',
    LOST: 'LOST',
    STOLEN: 'STOLEN',
};
// User Roles
exports.USER_ROLES = {
    SUPER_ADMIN: 'SUPER_ADMIN',
    ORG_ADMIN: 'ORG_ADMIN',
    SITE_ADMIN: 'SITE_ADMIN',
    AUDITOR: 'AUDITOR',
    READ_ONLY: 'READ_ONLY',
    SECRETS_ADMIN: 'SECRETS_ADMIN',
};
// Secret Types
exports.SECRET_TYPES = {
    LOGIN: 'LOGIN',
    SSH_KEY: 'SSH_KEY',
    API_TOKEN: 'API_TOKEN',
    CERTIFICATE: 'CERTIFICATE',
    DATABASE_PASSWORD: 'DATABASE_PASSWORD',
    ENCRYPTION_KEY: 'ENCRYPTION_KEY',
};
// Script Types
exports.SCRIPT_TYPES = {
    POWERSHELL: 'POWERSHELL',
    BASH: 'BASH',
    PYTHON: 'PYTHON',
    ANSIBLE: 'ANSIBLE',
    TERRAFORM: 'TERRAFORM',
};
// Compliance Frameworks
exports.COMPLIANCE_FRAMEWORKS = {
    CIS: 'CIS',
    NIST: 'NIST',
    ISO27001: 'ISO27001',
    SOC2: 'SOC2',
    GDPR: 'GDPR',
    HIPAA: 'HIPAA',
};
// Alert Severities
exports.ALERT_SEVERITIES = {
    INFO: 'INFO',
    WARNING: 'WARNING',
    ERROR: 'ERROR',
    CRITICAL: 'CRITICAL',
};
// Request Types
exports.REQUEST_TYPES = {
    CHANGE: 'CHANGE',
    INCIDENT: 'INCIDENT',
    SERVICE_REQUEST: 'SERVICE_REQUEST',
    ACCESS_REQUEST: 'ACCESS_REQUEST',
};
// Request Priorities
exports.REQUEST_PRIORITIES = {
    LOW: 'LOW',
    MEDIUM: 'MEDIUM',
    HIGH: 'HIGH',
    URGENT: 'URGENT',
};
// Request Statuses
exports.REQUEST_STATUSES = {
    DRAFT: 'DRAFT',
    SUBMITTED: 'SUBMITTED',
    IN_REVIEW: 'IN_REVIEW',
    APPROVED: 'APPROVED',
    IN_PROGRESS: 'IN_PROGRESS',
    COMPLETED: 'COMPLETED',
    REJECTED: 'REJECTED',
};
// Audit Actions
exports.AUDIT_ACTIONS = {
    CREATE: 'CREATE',
    READ: 'READ',
    UPDATE: 'UPDATE',
    DELETE: 'DELETE',
    LOGIN: 'LOGIN',
    LOGOUT: 'LOGOUT',
    EXPORT: 'EXPORT',
    IMPORT: 'IMPORT',
};
// Environment
exports.ENVIRONMENTS = {
    DEVELOPMENT: 'development',
    STAGING: 'staging',
    PRODUCTION: 'production',
};
// Database
exports.DATABASE_CONSTRAINTS = {
    MAX_STRING_LENGTH: 255,
    MAX_TEXT_LENGTH: 65535,
    MAX_JSON_LENGTH: 16777215,
};
// Cache Keys
exports.CACHE_KEYS = {
    USER_PROFILE: 'user:profile:',
    ORGANIZATION: 'org:',
    ASSET: 'asset:',
    POLICY: 'policy:',
    SECRET_COLLECTION: 'secret:collection:',
};
// WebSocket Events
exports.WEBSOCKET_EVENTS = {
    ALERT_CREATED: 'alert:created',
    ALERT_UPDATED: 'alert:updated',
    SCRIPT_EXECUTION_UPDATED: 'script:execution:updated',
    ASSET_UPDATED: 'asset:updated',
    USER_ACTIVITY: 'user:activity',
};
// Integration Types
exports.INTEGRATION_TYPES = {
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
};
// Default Settings
exports.DEFAULT_ORGANIZATION_SETTINGS = {
    allowGuestAccess: false,
    requireMFA: true,
    sessionTimeout: 24 * 60 * 60, // 24 hours in seconds
    maxLoginAttempts: 5,
    lockoutDuration: 15 * 60, // 15 minutes in seconds
    passwordExpiryDays: 90,
    auditLogRetentionDays: 365,
};
// Feature Flags
exports.FEATURE_FLAGS = {
    SECRETS_VAULT: 'secrets_vault',
    AUTOMATION_HUB: 'automation_hub',
    COMPLIANCE_MODULE: 'compliance_module',
    ADVANCED_REPORTING: 'advanced_reporting',
    SSO_INTEGRATION: 'sso_integration',
};
//# sourceMappingURL=index.js.map