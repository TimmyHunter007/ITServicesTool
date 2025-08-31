export declare const API_VERSION = "v1";
export declare const DEFAULT_PAGE_SIZE = 20;
export declare const MAX_PAGE_SIZE = 100;
export declare const JWT_EXPIRY = "15m";
export declare const REFRESH_TOKEN_EXPIRY = "7d";
export declare const SESSION_EXPIRY: number;
export declare const RATE_LIMIT_WINDOW: number;
export declare const RATE_LIMIT_MAX_REQUESTS = 100;
export declare const ADMIN_RATE_LIMIT_MAX_REQUESTS = 1000;
export declare const MAX_FILE_SIZE: number;
export declare const ALLOWED_FILE_TYPES: string[];
export declare const PASSWORD_MIN_LENGTH = 12;
export declare const PASSWORD_REQUIREMENTS: {
    minLength: number;
    requireUppercase: boolean;
    requireLowercase: boolean;
    requireNumbers: boolean;
    requireSpecialChars: boolean;
};
export declare const ASSET_TYPES: {
    readonly SERVER: "SERVER";
    readonly WORKSTATION: "WORKSTATION";
    readonly LAPTOP: "LAPTOP";
    readonly MOBILE_DEVICE: "MOBILE_DEVICE";
    readonly NETWORK_DEVICE: "NETWORK_DEVICE";
    readonly STORAGE_DEVICE: "STORAGE_DEVICE";
    readonly VIRTUAL_MACHINE: "VIRTUAL_MACHINE";
    readonly CONTAINER: "CONTAINER";
    readonly APPLICATION: "APPLICATION";
    readonly DATABASE: "DATABASE";
    readonly SERVICE: "SERVICE";
};
export declare const ASSET_STATUSES: {
    readonly PROCURED: "PROCURED";
    readonly IN_SERVICE: "IN_SERVICE";
    readonly MAINTENANCE: "MAINTENANCE";
    readonly RETIRED: "RETIRED";
    readonly LOST: "LOST";
    readonly STOLEN: "STOLEN";
};
export declare const USER_ROLES: {
    readonly SUPER_ADMIN: "SUPER_ADMIN";
    readonly ORG_ADMIN: "ORG_ADMIN";
    readonly SITE_ADMIN: "SITE_ADMIN";
    readonly AUDITOR: "AUDITOR";
    readonly READ_ONLY: "READ_ONLY";
    readonly SECRETS_ADMIN: "SECRETS_ADMIN";
};
export declare const SECRET_TYPES: {
    readonly LOGIN: "LOGIN";
    readonly SSH_KEY: "SSH_KEY";
    readonly API_TOKEN: "API_TOKEN";
    readonly CERTIFICATE: "CERTIFICATE";
    readonly DATABASE_PASSWORD: "DATABASE_PASSWORD";
    readonly ENCRYPTION_KEY: "ENCRYPTION_KEY";
};
export declare const SCRIPT_TYPES: {
    readonly POWERSHELL: "POWERSHELL";
    readonly BASH: "BASH";
    readonly PYTHON: "PYTHON";
    readonly ANSIBLE: "ANSIBLE";
    readonly TERRAFORM: "TERRAFORM";
};
export declare const COMPLIANCE_FRAMEWORKS: {
    readonly CIS: "CIS";
    readonly NIST: "NIST";
    readonly ISO27001: "ISO27001";
    readonly SOC2: "SOC2";
    readonly GDPR: "GDPR";
    readonly HIPAA: "HIPAA";
};
export declare const ALERT_SEVERITIES: {
    readonly INFO: "INFO";
    readonly WARNING: "WARNING";
    readonly ERROR: "ERROR";
    readonly CRITICAL: "CRITICAL";
};
export declare const REQUEST_TYPES: {
    readonly CHANGE: "CHANGE";
    readonly INCIDENT: "INCIDENT";
    readonly SERVICE_REQUEST: "SERVICE_REQUEST";
    readonly ACCESS_REQUEST: "ACCESS_REQUEST";
};
export declare const REQUEST_PRIORITIES: {
    readonly LOW: "LOW";
    readonly MEDIUM: "MEDIUM";
    readonly HIGH: "HIGH";
    readonly URGENT: "URGENT";
};
export declare const REQUEST_STATUSES: {
    readonly DRAFT: "DRAFT";
    readonly SUBMITTED: "SUBMITTED";
    readonly IN_REVIEW: "IN_REVIEW";
    readonly APPROVED: "APPROVED";
    readonly IN_PROGRESS: "IN_PROGRESS";
    readonly COMPLETED: "COMPLETED";
    readonly REJECTED: "REJECTED";
};
export declare const AUDIT_ACTIONS: {
    readonly CREATE: "CREATE";
    readonly READ: "READ";
    readonly UPDATE: "UPDATE";
    readonly DELETE: "DELETE";
    readonly LOGIN: "LOGIN";
    readonly LOGOUT: "LOGOUT";
    readonly EXPORT: "EXPORT";
    readonly IMPORT: "IMPORT";
};
export declare const ENVIRONMENTS: {
    readonly DEVELOPMENT: "development";
    readonly STAGING: "staging";
    readonly PRODUCTION: "production";
};
export declare const DATABASE_CONSTRAINTS: {
    readonly MAX_STRING_LENGTH: 255;
    readonly MAX_TEXT_LENGTH: 65535;
    readonly MAX_JSON_LENGTH: 16777215;
};
export declare const CACHE_KEYS: {
    readonly USER_PROFILE: "user:profile:";
    readonly ORGANIZATION: "org:";
    readonly ASSET: "asset:";
    readonly POLICY: "policy:";
    readonly SECRET_COLLECTION: "secret:collection:";
};
export declare const WEBSOCKET_EVENTS: {
    readonly ALERT_CREATED: "alert:created";
    readonly ALERT_UPDATED: "alert:updated";
    readonly SCRIPT_EXECUTION_UPDATED: "script:execution:updated";
    readonly ASSET_UPDATED: "asset:updated";
    readonly USER_ACTIVITY: "user:activity";
};
export declare const INTEGRATION_TYPES: {
    readonly AZURE_AD: "azure_ad";
    readonly INTUNE: "intune";
    readonly DEFENDER: "defender";
    readonly JAMF: "jamf";
    readonly CROWDSTRIKE: "crowdstrike";
    readonly JIRA: "jira";
    readonly SERVICENOW: "servicenow";
    readonly SLACK: "slack";
    readonly TEAMS: "teams";
    readonly PAGERDUTY: "pagerduty";
};
export declare const DEFAULT_ORGANIZATION_SETTINGS: {
    readonly allowGuestAccess: false;
    readonly requireMFA: true;
    readonly sessionTimeout: number;
    readonly maxLoginAttempts: 5;
    readonly lockoutDuration: number;
    readonly passwordExpiryDays: 90;
    readonly auditLogRetentionDays: 365;
};
export declare const FEATURE_FLAGS: {
    readonly SECRETS_VAULT: "secrets_vault";
    readonly AUTOMATION_HUB: "automation_hub";
    readonly COMPLIANCE_MODULE: "compliance_module";
    readonly ADVANCED_REPORTING: "advanced_reporting";
    readonly SSO_INTEGRATION: "sso_integration";
};
//# sourceMappingURL=index.d.ts.map