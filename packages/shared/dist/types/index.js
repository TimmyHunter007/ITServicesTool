"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.schemas = exports.PaginatedResponseSchema = exports.PaginationSchema = exports.ApiResponseSchema = exports.AuditLogSchema = exports.AuditActionSchema = exports.RequestSchema = exports.RequestPrioritySchema = exports.RequestTypeSchema = exports.AlertSchema = exports.AlertSeveritySchema = exports.ComplianceResultSchema = exports.ComplianceCheckSchema = exports.ComplianceFrameworkSchema = exports.ScriptExecutionSchema = exports.ScriptSchema = exports.ScriptTypeSchema = exports.SecretCollectionSchema = exports.SecretSchema = exports.SecretTypeSchema = exports.PolicyAcknowledgmentSchema = exports.PolicySchema = exports.AssetRelationshipSchema = exports.RelationshipTypeSchema = exports.AssetSchema = exports.AssetStatusSchema = exports.AssetTypeSchema = exports.OrganizationSchema = exports.UserSchema = exports.BaseEntitySchema = void 0;
const zod_1 = require("zod");
// Base types
exports.BaseEntitySchema = zod_1.z.object({
    id: zod_1.z.string().uuid(),
    createdAt: zod_1.z.date(),
    updatedAt: zod_1.z.date(),
    organizationId: zod_1.z.string().uuid(),
});
// User and Authentication
exports.UserSchema = exports.BaseEntitySchema.extend({
    email: zod_1.z.string().email(),
    firstName: zod_1.z.string(),
    lastName: zod_1.z.string(),
    isActive: zod_1.z.boolean(),
    lastLoginAt: zod_1.z.date().nullable(),
    mfaEnabled: zod_1.z.boolean(),
    role: zod_1.z.enum(['SUPER_ADMIN', 'ORG_ADMIN', 'SITE_ADMIN', 'AUDITOR', 'READ_ONLY', 'SECRETS_ADMIN']),
});
// Organization and Tenancy
exports.OrganizationSchema = exports.BaseEntitySchema.extend({
    name: zod_1.z.string(),
    slug: zod_1.z.string(),
    domain: zod_1.z.string().optional(),
    settings: zod_1.z.record(zod_1.z.unknown()),
    isActive: zod_1.z.boolean(),
});
// Asset & CMDB
exports.AssetTypeSchema = zod_1.z.enum([
    'SERVER',
    'WORKSTATION',
    'LAPTOP',
    'MOBILE_DEVICE',
    'NETWORK_DEVICE',
    'STORAGE_DEVICE',
    'VIRTUAL_MACHINE',
    'CONTAINER',
    'APPLICATION',
    'DATABASE',
    'SERVICE',
]);
exports.AssetStatusSchema = zod_1.z.enum([
    'PROCURED',
    'IN_SERVICE',
    'MAINTENANCE',
    'RETIRED',
    'LOST',
    'STOLEN',
]);
exports.AssetSchema = exports.BaseEntitySchema.extend({
    name: zod_1.z.string(),
    type: exports.AssetTypeSchema,
    status: exports.AssetStatusSchema,
    serialNumber: zod_1.z.string().optional(),
    model: zod_1.z.string().optional(),
    manufacturer: zod_1.z.string().optional(),
    location: zod_1.z.string().optional(),
    assignedTo: zod_1.z.string().uuid().optional(),
    assignedAt: zod_1.z.date().optional(),
    purchasedAt: zod_1.z.date().optional(),
    warrantyExpiresAt: zod_1.z.date().optional(),
    retiredAt: zod_1.z.date().optional(),
    tags: zod_1.z.array(zod_1.z.string()),
    metadata: zod_1.z.record(zod_1.z.unknown()),
});
// Asset Relationships
exports.RelationshipTypeSchema = zod_1.z.enum([
    'DEPENDS_ON',
    'HOSTS',
    'RUNS_ON',
    'CONNECTS_TO',
    'BACKS_UP',
    'MONITORS',
]);
exports.AssetRelationshipSchema = exports.BaseEntitySchema.extend({
    sourceAssetId: zod_1.z.string().uuid(),
    targetAssetId: zod_1.z.string().uuid(),
    relationshipType: exports.RelationshipTypeSchema,
    description: zod_1.z.string().optional(),
});
// Policies & Knowledge Base
exports.PolicySchema = exports.BaseEntitySchema.extend({
    title: zod_1.z.string(),
    content: zod_1.z.string(), // Markdown content
    version: zod_1.z.number(),
    isPublished: zod_1.z.boolean(),
    requiresAcknowledgment: zod_1.z.boolean(),
    publishedAt: zod_1.z.date().nullable(),
    publishedBy: zod_1.z.string().uuid().nullable(),
    tags: zod_1.z.array(zod_1.z.string()),
    category: zod_1.z.string(),
});
exports.PolicyAcknowledgmentSchema = exports.BaseEntitySchema.extend({
    policyId: zod_1.z.string().uuid(),
    userId: zod_1.z.string().uuid(),
    acknowledgedAt: zod_1.z.date(),
    ipAddress: zod_1.z.string(),
    userAgent: zod_1.z.string(),
});
// Secrets Vault
exports.SecretTypeSchema = zod_1.z.enum([
    'LOGIN',
    'SSH_KEY',
    'API_TOKEN',
    'CERTIFICATE',
    'DATABASE_PASSWORD',
    'ENCRYPTION_KEY',
]);
exports.SecretSchema = exports.BaseEntitySchema.extend({
    name: zod_1.z.string(),
    type: exports.SecretTypeSchema,
    collectionId: zod_1.z.string().uuid(),
    encryptedData: zod_1.z.string(), // Base64 encoded encrypted data
    encryptedMetadata: zod_1.z.string(), // Base64 encoded encrypted metadata
    lastAccessedAt: zod_1.z.date().nullable(),
    lastAccessedBy: zod_1.z.string().uuid().nullable(),
    expiresAt: zod_1.z.date().nullable(),
    tags: zod_1.z.array(zod_1.z.string()),
});
exports.SecretCollectionSchema = exports.BaseEntitySchema.extend({
    name: zod_1.z.string(),
    description: zod_1.z.string().optional(),
    color: zod_1.z.string().optional(),
    tags: zod_1.z.array(zod_1.z.string()),
});
// Automation & Scripts
exports.ScriptTypeSchema = zod_1.z.enum([
    'POWERSHELL',
    'BASH',
    'PYTHON',
    'ANSIBLE',
    'TERRAFORM',
]);
exports.ScriptSchema = exports.BaseEntitySchema.extend({
    name: zod_1.z.string(),
    description: zod_1.z.string(),
    type: exports.ScriptTypeSchema,
    content: zod_1.z.string(),
    parameters: zod_1.z.array(zod_1.z.object({
        name: zod_1.z.string(),
        type: zod_1.z.string(),
        required: zod_1.z.boolean(),
        defaultValue: zod_1.z.string().optional(),
    })),
    tags: zod_1.z.array(zod_1.z.string()),
    isActive: zod_1.z.boolean(),
    createdBy: zod_1.z.string().uuid(),
});
exports.ScriptExecutionSchema = exports.BaseEntitySchema.extend({
    scriptId: zod_1.z.string().uuid(),
    executedBy: zod_1.z.string().uuid(),
    parameters: zod_1.z.record(zod_1.z.string()),
    status: zod_1.z.enum(['PENDING', 'RUNNING', 'COMPLETED', 'FAILED', 'CANCELLED']),
    startedAt: zod_1.z.date().nullable(),
    completedAt: zod_1.z.date().nullable(),
    output: zod_1.z.string().optional(),
    error: zod_1.z.string().optional(),
    targetAssets: zod_1.z.array(zod_1.z.string().uuid()),
});
// Compliance & Posture
exports.ComplianceFrameworkSchema = zod_1.z.enum([
    'CIS',
    'NIST',
    'ISO27001',
    'SOC2',
    'GDPR',
    'HIPAA',
]);
exports.ComplianceCheckSchema = exports.BaseEntitySchema.extend({
    name: zod_1.z.string(),
    description: zod_1.z.string(),
    framework: exports.ComplianceFrameworkSchema,
    category: zod_1.z.string(),
    severity: zod_1.z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
    remediation: zod_1.z.string(),
    isActive: zod_1.z.boolean(),
});
exports.ComplianceResultSchema = exports.BaseEntitySchema.extend({
    checkId: zod_1.z.string().uuid(),
    assetId: zod_1.z.string().uuid(),
    status: zod_1.z.enum(['PASS', 'FAIL', 'WARNING', 'NOT_APPLICABLE']),
    evidence: zod_1.z.string().optional(),
    lastCheckedAt: zod_1.z.date(),
    remediatedAt: zod_1.z.date().nullable(),
});
// Monitoring & Alerts
exports.AlertSeveritySchema = zod_1.z.enum([
    'INFO',
    'WARNING',
    'ERROR',
    'CRITICAL',
]);
exports.AlertSchema = exports.BaseEntitySchema.extend({
    title: zod_1.z.string(),
    description: zod_1.z.string(),
    severity: exports.AlertSeveritySchema,
    source: zod_1.z.string(),
    sourceId: zod_1.z.string().optional(),
    assetId: zod_1.z.string().uuid().optional(),
    isResolved: zod_1.z.boolean(),
    resolvedAt: zod_1.z.date().nullable(),
    resolvedBy: zod_1.z.string().uuid().nullable(),
    metadata: zod_1.z.record(zod_1.z.unknown()),
});
// Requests & Change Management
exports.RequestTypeSchema = zod_1.z.enum([
    'CHANGE',
    'INCIDENT',
    'SERVICE_REQUEST',
    'ACCESS_REQUEST',
]);
exports.RequestPrioritySchema = zod_1.z.enum([
    'LOW',
    'MEDIUM',
    'HIGH',
    'URGENT',
]);
exports.RequestSchema = exports.BaseEntitySchema.extend({
    title: zod_1.z.string(),
    description: zod_1.z.string(),
    type: exports.RequestTypeSchema,
    priority: exports.RequestPrioritySchema,
    status: zod_1.z.enum(['DRAFT', 'SUBMITTED', 'IN_REVIEW', 'APPROVED', 'IN_PROGRESS', 'COMPLETED', 'REJECTED']),
    requesterId: zod_1.z.string().uuid(),
    assigneeId: zod_1.z.string().uuid().optional(),
    submittedAt: zod_1.z.date().nullable(),
    completedAt: zod_1.z.date().nullable(),
    tags: zod_1.z.array(zod_1.z.string()),
});
// Audit Log
exports.AuditActionSchema = zod_1.z.enum([
    'CREATE',
    'READ',
    'UPDATE',
    'DELETE',
    'LOGIN',
    'LOGOUT',
    'EXPORT',
    'IMPORT',
]);
exports.AuditLogSchema = exports.BaseEntitySchema.extend({
    userId: zod_1.z.string().uuid().optional(),
    action: exports.AuditActionSchema,
    resourceType: zod_1.z.string(),
    resourceId: zod_1.z.string().uuid().optional(),
    details: zod_1.z.record(zod_1.z.unknown()),
    ipAddress: zod_1.z.string(),
    userAgent: zod_1.z.string(),
    timestamp: zod_1.z.date(),
});
// API Response types
const ApiResponseSchema = (dataSchema) => zod_1.z.object({
    success: zod_1.z.boolean(),
    data: dataSchema.optional(),
    error: zod_1.z.string().optional(),
    message: zod_1.z.string().optional(),
});
exports.ApiResponseSchema = ApiResponseSchema;
// Pagination
exports.PaginationSchema = zod_1.z.object({
    page: zod_1.z.number().min(1),
    limit: zod_1.z.number().min(1).max(100),
    total: zod_1.z.number(),
    totalPages: zod_1.z.number(),
});
const PaginatedResponseSchema = (dataSchema) => (0, exports.ApiResponseSchema)(zod_1.z.object({
    items: zod_1.z.array(dataSchema),
    pagination: exports.PaginationSchema,
}));
exports.PaginatedResponseSchema = PaginatedResponseSchema;
// Export all schemas
exports.schemas = {
    User: exports.UserSchema,
    Organization: exports.OrganizationSchema,
    Asset: exports.AssetSchema,
    AssetRelationship: exports.AssetRelationshipSchema,
    Policy: exports.PolicySchema,
    PolicyAcknowledgment: exports.PolicyAcknowledgmentSchema,
    Secret: exports.SecretSchema,
    SecretCollection: exports.SecretCollectionSchema,
    Script: exports.ScriptSchema,
    ScriptExecution: exports.ScriptExecutionSchema,
    ComplianceCheck: exports.ComplianceCheckSchema,
    ComplianceResult: exports.ComplianceResultSchema,
    Alert: exports.AlertSchema,
    Request: exports.RequestSchema,
    AuditLog: exports.AuditLogSchema,
};
//# sourceMappingURL=index.js.map