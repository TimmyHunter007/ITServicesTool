import { z } from 'zod';

// Base types
export const BaseEntitySchema = z.object({
  id: z.string().uuid(),
  createdAt: z.date(),
  updatedAt: z.date(),
  organizationId: z.string().uuid(),
});

export type BaseEntity = z.infer<typeof BaseEntitySchema>;

// User and Authentication
export const UserSchema = BaseEntitySchema.extend({
  email: z.string().email(),
  firstName: z.string(),
  lastName: z.string(),
  isActive: z.boolean(),
  lastLoginAt: z.date().nullable(),
  mfaEnabled: z.boolean(),
  role: z.enum(['SUPER_ADMIN', 'ORG_ADMIN', 'SITE_ADMIN', 'AUDITOR', 'READ_ONLY', 'SECRETS_ADMIN']),
});

export type User = z.infer<typeof UserSchema>;

// Organization and Tenancy
export const OrganizationSchema = BaseEntitySchema.extend({
  name: z.string(),
  slug: z.string(),
  domain: z.string().optional(),
  settings: z.record(z.unknown()),
  isActive: z.boolean(),
});

export type Organization = z.infer<typeof OrganizationSchema>;

// Asset & CMDB
export const AssetTypeSchema = z.enum([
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

export const AssetStatusSchema = z.enum([
  'PROCURED',
  'IN_SERVICE',
  'MAINTENANCE',
  'RETIRED',
  'LOST',
  'STOLEN',
]);

export const AssetSchema = BaseEntitySchema.extend({
  name: z.string(),
  type: AssetTypeSchema,
  status: AssetStatusSchema,
  serialNumber: z.string().optional(),
  model: z.string().optional(),
  manufacturer: z.string().optional(),
  location: z.string().optional(),
  assignedTo: z.string().uuid().optional(),
  assignedAt: z.date().optional(),
  purchasedAt: z.date().optional(),
  warrantyExpiresAt: z.date().optional(),
  retiredAt: z.date().optional(),
  tags: z.array(z.string()),
  metadata: z.record(z.unknown()),
});

export type Asset = z.infer<typeof AssetSchema>;

// Asset Relationships
export const RelationshipTypeSchema = z.enum([
  'DEPENDS_ON',
  'HOSTS',
  'RUNS_ON',
  'CONNECTS_TO',
  'BACKS_UP',
  'MONITORS',
]);

export const AssetRelationshipSchema = BaseEntitySchema.extend({
  sourceAssetId: z.string().uuid(),
  targetAssetId: z.string().uuid(),
  relationshipType: RelationshipTypeSchema,
  description: z.string().optional(),
});

export type AssetRelationship = z.infer<typeof AssetRelationshipSchema>;

// Policies & Knowledge Base
export const PolicySchema = BaseEntitySchema.extend({
  title: z.string(),
  content: z.string(), // Markdown content
  version: z.number(),
  isPublished: z.boolean(),
  requiresAcknowledgment: z.boolean(),
  publishedAt: z.date().nullable(),
  publishedBy: z.string().uuid().nullable(),
  tags: z.array(z.string()),
  category: z.string(),
});

export type Policy = z.infer<typeof PolicySchema>;

export const PolicyAcknowledgmentSchema = BaseEntitySchema.extend({
  policyId: z.string().uuid(),
  userId: z.string().uuid(),
  acknowledgedAt: z.date(),
  ipAddress: z.string(),
  userAgent: z.string(),
});

export type PolicyAcknowledgment = z.infer<typeof PolicyAcknowledgmentSchema>;

// Secrets Vault
export const SecretTypeSchema = z.enum([
  'LOGIN',
  'SSH_KEY',
  'API_TOKEN',
  'CERTIFICATE',
  'DATABASE_PASSWORD',
  'ENCRYPTION_KEY',
]);

export const SecretSchema = BaseEntitySchema.extend({
  name: z.string(),
  type: SecretTypeSchema,
  collectionId: z.string().uuid(),
  encryptedData: z.string(), // Base64 encoded encrypted data
  encryptedMetadata: z.string(), // Base64 encoded encrypted metadata
  lastAccessedAt: z.date().nullable(),
  lastAccessedBy: z.string().uuid().nullable(),
  expiresAt: z.date().nullable(),
  tags: z.array(z.string()),
});

export type Secret = z.infer<typeof SecretSchema>;

export const SecretCollectionSchema = BaseEntitySchema.extend({
  name: z.string(),
  description: z.string().optional(),
  color: z.string().optional(),
  tags: z.array(z.string()),
});

export type SecretCollection = z.infer<typeof SecretCollectionSchema>;

// Automation & Scripts
export const ScriptTypeSchema = z.enum([
  'POWERSHELL',
  'BASH',
  'PYTHON',
  'ANSIBLE',
  'TERRAFORM',
]);

export const ScriptSchema = BaseEntitySchema.extend({
  name: z.string(),
  description: z.string(),
  type: ScriptTypeSchema,
  content: z.string(),
  parameters: z.array(z.object({
    name: z.string(),
    type: z.string(),
    required: z.boolean(),
    defaultValue: z.string().optional(),
  })),
  tags: z.array(z.string()),
  isActive: z.boolean(),
  createdBy: z.string().uuid(),
});

export type Script = z.infer<typeof ScriptSchema>;

export const ScriptExecutionSchema = BaseEntitySchema.extend({
  scriptId: z.string().uuid(),
  executedBy: z.string().uuid(),
  parameters: z.record(z.string()),
  status: z.enum(['PENDING', 'RUNNING', 'COMPLETED', 'FAILED', 'CANCELLED']),
  startedAt: z.date().nullable(),
  completedAt: z.date().nullable(),
  output: z.string().optional(),
  error: z.string().optional(),
  targetAssets: z.array(z.string().uuid()),
});

export type ScriptExecution = z.infer<typeof ScriptExecutionSchema>;

// Compliance & Posture
export const ComplianceFrameworkSchema = z.enum([
  'CIS',
  'NIST',
  'ISO27001',
  'SOC2',
  'GDPR',
  'HIPAA',
]);

export const ComplianceCheckSchema = BaseEntitySchema.extend({
  name: z.string(),
  description: z.string(),
  framework: ComplianceFrameworkSchema,
  category: z.string(),
  severity: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
  remediation: z.string(),
  isActive: z.boolean(),
});

export type ComplianceCheck = z.infer<typeof ComplianceCheckSchema>;

export const ComplianceResultSchema = BaseEntitySchema.extend({
  checkId: z.string().uuid(),
  assetId: z.string().uuid(),
  status: z.enum(['PASS', 'FAIL', 'WARNING', 'NOT_APPLICABLE']),
  evidence: z.string().optional(),
  lastCheckedAt: z.date(),
  remediatedAt: z.date().nullable(),
});

export type ComplianceResult = z.infer<typeof ComplianceResultSchema>;

// Monitoring & Alerts
export const AlertSeveritySchema = z.enum([
  'INFO',
  'WARNING',
  'ERROR',
  'CRITICAL',
]);

export const AlertSchema = BaseEntitySchema.extend({
  title: z.string(),
  description: z.string(),
  severity: AlertSeveritySchema,
  source: z.string(),
  sourceId: z.string().optional(),
  assetId: z.string().uuid().optional(),
  isResolved: z.boolean(),
  resolvedAt: z.date().nullable(),
  resolvedBy: z.string().uuid().nullable(),
  metadata: z.record(z.unknown()),
});

export type Alert = z.infer<typeof AlertSchema>;

// Requests & Change Management
export const RequestTypeSchema = z.enum([
  'CHANGE',
  'INCIDENT',
  'SERVICE_REQUEST',
  'ACCESS_REQUEST',
]);

export const RequestPrioritySchema = z.enum([
  'LOW',
  'MEDIUM',
  'HIGH',
  'URGENT',
]);

export const RequestSchema = BaseEntitySchema.extend({
  title: z.string(),
  description: z.string(),
  type: RequestTypeSchema,
  priority: RequestPrioritySchema,
  status: z.enum(['DRAFT', 'SUBMITTED', 'IN_REVIEW', 'APPROVED', 'IN_PROGRESS', 'COMPLETED', 'REJECTED']),
  requesterId: z.string().uuid(),
  assigneeId: z.string().uuid().optional(),
  submittedAt: z.date().nullable(),
  completedAt: z.date().nullable(),
  tags: z.array(z.string()),
});

export type Request = z.infer<typeof RequestSchema>;

// Audit Log
export const AuditActionSchema = z.enum([
  'CREATE',
  'READ',
  'UPDATE',
  'DELETE',
  'LOGIN',
  'LOGOUT',
  'EXPORT',
  'IMPORT',
]);

export const AuditLogSchema = BaseEntitySchema.extend({
  userId: z.string().uuid().optional(),
  action: AuditActionSchema,
  resourceType: z.string(),
  resourceId: z.string().uuid().optional(),
  details: z.record(z.unknown()),
  ipAddress: z.string(),
  userAgent: z.string(),
  timestamp: z.date(),
});

export type AuditLog = z.infer<typeof AuditLogSchema>;

// API Response types
export const ApiResponseSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    success: z.boolean(),
    data: dataSchema.optional(),
    error: z.string().optional(),
    message: z.string().optional(),
  });

export type ApiResponse<T> = {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
};

// Pagination
export const PaginationSchema = z.object({
  page: z.number().min(1),
  limit: z.number().min(1).max(100),
  total: z.number(),
  totalPages: z.number(),
});

export type Pagination = z.infer<typeof PaginationSchema>;

export const PaginatedResponseSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  ApiResponseSchema(z.object({
    items: z.array(dataSchema),
    pagination: PaginationSchema,
  }));

export type PaginatedResponse<T> = ApiResponse<{
  items: T[];
  pagination: Pagination;
}>;

// Export all schemas
export const schemas = {
  User: UserSchema,
  Organization: OrganizationSchema,
  Asset: AssetSchema,
  AssetRelationship: AssetRelationshipSchema,
  Policy: PolicySchema,
  PolicyAcknowledgment: PolicyAcknowledgmentSchema,
  Secret: SecretSchema,
  SecretCollection: SecretCollectionSchema,
  Script: ScriptSchema,
  ScriptExecution: ScriptExecutionSchema,
  ComplianceCheck: ComplianceCheckSchema,
  ComplianceResult: ComplianceResultSchema,
  Alert: AlertSchema,
  Request: RequestSchema,
  AuditLog: AuditLogSchema,
} as const;
