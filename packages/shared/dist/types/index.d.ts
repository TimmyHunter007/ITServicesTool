import { z } from 'zod';
export declare const BaseEntitySchema: z.ZodObject<{
    id: z.ZodString;
    createdAt: z.ZodDate;
    updatedAt: z.ZodDate;
    organizationId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    organizationId: string;
}, {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    organizationId: string;
}>;
export type BaseEntity = z.infer<typeof BaseEntitySchema>;
export declare const UserSchema: z.ZodObject<{
    id: z.ZodString;
    createdAt: z.ZodDate;
    updatedAt: z.ZodDate;
    organizationId: z.ZodString;
} & {
    email: z.ZodString;
    firstName: z.ZodString;
    lastName: z.ZodString;
    isActive: z.ZodBoolean;
    lastLoginAt: z.ZodNullable<z.ZodDate>;
    mfaEnabled: z.ZodBoolean;
    role: z.ZodEnum<["SUPER_ADMIN", "ORG_ADMIN", "SITE_ADMIN", "AUDITOR", "READ_ONLY", "SECRETS_ADMIN"]>;
}, "strip", z.ZodTypeAny, {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    organizationId: string;
    email: string;
    firstName: string;
    lastName: string;
    isActive: boolean;
    lastLoginAt: Date | null;
    mfaEnabled: boolean;
    role: "SUPER_ADMIN" | "ORG_ADMIN" | "SITE_ADMIN" | "AUDITOR" | "READ_ONLY" | "SECRETS_ADMIN";
}, {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    organizationId: string;
    email: string;
    firstName: string;
    lastName: string;
    isActive: boolean;
    lastLoginAt: Date | null;
    mfaEnabled: boolean;
    role: "SUPER_ADMIN" | "ORG_ADMIN" | "SITE_ADMIN" | "AUDITOR" | "READ_ONLY" | "SECRETS_ADMIN";
}>;
export type User = z.infer<typeof UserSchema>;
export declare const OrganizationSchema: z.ZodObject<{
    id: z.ZodString;
    createdAt: z.ZodDate;
    updatedAt: z.ZodDate;
    organizationId: z.ZodString;
} & {
    name: z.ZodString;
    slug: z.ZodString;
    domain: z.ZodOptional<z.ZodString>;
    settings: z.ZodRecord<z.ZodString, z.ZodUnknown>;
    isActive: z.ZodBoolean;
}, "strip", z.ZodTypeAny, {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    organizationId: string;
    isActive: boolean;
    name: string;
    slug: string;
    settings: Record<string, unknown>;
    domain?: string | undefined;
}, {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    organizationId: string;
    isActive: boolean;
    name: string;
    slug: string;
    settings: Record<string, unknown>;
    domain?: string | undefined;
}>;
export type Organization = z.infer<typeof OrganizationSchema>;
export declare const AssetTypeSchema: z.ZodEnum<["SERVER", "WORKSTATION", "LAPTOP", "MOBILE_DEVICE", "NETWORK_DEVICE", "STORAGE_DEVICE", "VIRTUAL_MACHINE", "CONTAINER", "APPLICATION", "DATABASE", "SERVICE"]>;
export declare const AssetStatusSchema: z.ZodEnum<["PROCURED", "IN_SERVICE", "MAINTENANCE", "RETIRED", "LOST", "STOLEN"]>;
export declare const AssetSchema: z.ZodObject<{
    id: z.ZodString;
    createdAt: z.ZodDate;
    updatedAt: z.ZodDate;
    organizationId: z.ZodString;
} & {
    name: z.ZodString;
    type: z.ZodEnum<["SERVER", "WORKSTATION", "LAPTOP", "MOBILE_DEVICE", "NETWORK_DEVICE", "STORAGE_DEVICE", "VIRTUAL_MACHINE", "CONTAINER", "APPLICATION", "DATABASE", "SERVICE"]>;
    status: z.ZodEnum<["PROCURED", "IN_SERVICE", "MAINTENANCE", "RETIRED", "LOST", "STOLEN"]>;
    serialNumber: z.ZodOptional<z.ZodString>;
    model: z.ZodOptional<z.ZodString>;
    manufacturer: z.ZodOptional<z.ZodString>;
    location: z.ZodOptional<z.ZodString>;
    assignedTo: z.ZodOptional<z.ZodString>;
    assignedAt: z.ZodOptional<z.ZodDate>;
    purchasedAt: z.ZodOptional<z.ZodDate>;
    warrantyExpiresAt: z.ZodOptional<z.ZodDate>;
    retiredAt: z.ZodOptional<z.ZodDate>;
    tags: z.ZodArray<z.ZodString, "many">;
    metadata: z.ZodRecord<z.ZodString, z.ZodUnknown>;
}, "strip", z.ZodTypeAny, {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    organizationId: string;
    type: "SERVER" | "WORKSTATION" | "LAPTOP" | "MOBILE_DEVICE" | "NETWORK_DEVICE" | "STORAGE_DEVICE" | "VIRTUAL_MACHINE" | "CONTAINER" | "APPLICATION" | "DATABASE" | "SERVICE";
    status: "PROCURED" | "IN_SERVICE" | "MAINTENANCE" | "RETIRED" | "LOST" | "STOLEN";
    name: string;
    tags: string[];
    metadata: Record<string, unknown>;
    serialNumber?: string | undefined;
    model?: string | undefined;
    manufacturer?: string | undefined;
    location?: string | undefined;
    assignedTo?: string | undefined;
    assignedAt?: Date | undefined;
    purchasedAt?: Date | undefined;
    warrantyExpiresAt?: Date | undefined;
    retiredAt?: Date | undefined;
}, {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    organizationId: string;
    type: "SERVER" | "WORKSTATION" | "LAPTOP" | "MOBILE_DEVICE" | "NETWORK_DEVICE" | "STORAGE_DEVICE" | "VIRTUAL_MACHINE" | "CONTAINER" | "APPLICATION" | "DATABASE" | "SERVICE";
    status: "PROCURED" | "IN_SERVICE" | "MAINTENANCE" | "RETIRED" | "LOST" | "STOLEN";
    name: string;
    tags: string[];
    metadata: Record<string, unknown>;
    serialNumber?: string | undefined;
    model?: string | undefined;
    manufacturer?: string | undefined;
    location?: string | undefined;
    assignedTo?: string | undefined;
    assignedAt?: Date | undefined;
    purchasedAt?: Date | undefined;
    warrantyExpiresAt?: Date | undefined;
    retiredAt?: Date | undefined;
}>;
export type Asset = z.infer<typeof AssetSchema>;
export declare const RelationshipTypeSchema: z.ZodEnum<["DEPENDS_ON", "HOSTS", "RUNS_ON", "CONNECTS_TO", "BACKS_UP", "MONITORS"]>;
export declare const AssetRelationshipSchema: z.ZodObject<{
    id: z.ZodString;
    createdAt: z.ZodDate;
    updatedAt: z.ZodDate;
    organizationId: z.ZodString;
} & {
    sourceAssetId: z.ZodString;
    targetAssetId: z.ZodString;
    relationshipType: z.ZodEnum<["DEPENDS_ON", "HOSTS", "RUNS_ON", "CONNECTS_TO", "BACKS_UP", "MONITORS"]>;
    description: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    organizationId: string;
    sourceAssetId: string;
    targetAssetId: string;
    relationshipType: "DEPENDS_ON" | "HOSTS" | "RUNS_ON" | "CONNECTS_TO" | "BACKS_UP" | "MONITORS";
    description?: string | undefined;
}, {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    organizationId: string;
    sourceAssetId: string;
    targetAssetId: string;
    relationshipType: "DEPENDS_ON" | "HOSTS" | "RUNS_ON" | "CONNECTS_TO" | "BACKS_UP" | "MONITORS";
    description?: string | undefined;
}>;
export type AssetRelationship = z.infer<typeof AssetRelationshipSchema>;
export declare const PolicySchema: z.ZodObject<{
    id: z.ZodString;
    createdAt: z.ZodDate;
    updatedAt: z.ZodDate;
    organizationId: z.ZodString;
} & {
    title: z.ZodString;
    content: z.ZodString;
    version: z.ZodNumber;
    isPublished: z.ZodBoolean;
    requiresAcknowledgment: z.ZodBoolean;
    publishedAt: z.ZodNullable<z.ZodDate>;
    publishedBy: z.ZodNullable<z.ZodString>;
    tags: z.ZodArray<z.ZodString, "many">;
    category: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    organizationId: string;
    tags: string[];
    title: string;
    content: string;
    version: number;
    isPublished: boolean;
    requiresAcknowledgment: boolean;
    publishedAt: Date | null;
    publishedBy: string | null;
    category: string;
}, {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    organizationId: string;
    tags: string[];
    title: string;
    content: string;
    version: number;
    isPublished: boolean;
    requiresAcknowledgment: boolean;
    publishedAt: Date | null;
    publishedBy: string | null;
    category: string;
}>;
export type Policy = z.infer<typeof PolicySchema>;
export declare const PolicyAcknowledgmentSchema: z.ZodObject<{
    id: z.ZodString;
    createdAt: z.ZodDate;
    updatedAt: z.ZodDate;
    organizationId: z.ZodString;
} & {
    policyId: z.ZodString;
    userId: z.ZodString;
    acknowledgedAt: z.ZodDate;
    ipAddress: z.ZodString;
    userAgent: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    organizationId: string;
    policyId: string;
    userId: string;
    acknowledgedAt: Date;
    ipAddress: string;
    userAgent: string;
}, {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    organizationId: string;
    policyId: string;
    userId: string;
    acknowledgedAt: Date;
    ipAddress: string;
    userAgent: string;
}>;
export type PolicyAcknowledgment = z.infer<typeof PolicyAcknowledgmentSchema>;
export declare const SecretTypeSchema: z.ZodEnum<["LOGIN", "SSH_KEY", "API_TOKEN", "CERTIFICATE", "DATABASE_PASSWORD", "ENCRYPTION_KEY"]>;
export declare const SecretSchema: z.ZodObject<{
    id: z.ZodString;
    createdAt: z.ZodDate;
    updatedAt: z.ZodDate;
    organizationId: z.ZodString;
} & {
    name: z.ZodString;
    type: z.ZodEnum<["LOGIN", "SSH_KEY", "API_TOKEN", "CERTIFICATE", "DATABASE_PASSWORD", "ENCRYPTION_KEY"]>;
    collectionId: z.ZodString;
    encryptedData: z.ZodString;
    encryptedMetadata: z.ZodString;
    lastAccessedAt: z.ZodNullable<z.ZodDate>;
    lastAccessedBy: z.ZodNullable<z.ZodString>;
    expiresAt: z.ZodNullable<z.ZodDate>;
    tags: z.ZodArray<z.ZodString, "many">;
}, "strip", z.ZodTypeAny, {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    organizationId: string;
    type: "LOGIN" | "SSH_KEY" | "API_TOKEN" | "CERTIFICATE" | "DATABASE_PASSWORD" | "ENCRYPTION_KEY";
    name: string;
    tags: string[];
    collectionId: string;
    encryptedData: string;
    encryptedMetadata: string;
    lastAccessedAt: Date | null;
    lastAccessedBy: string | null;
    expiresAt: Date | null;
}, {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    organizationId: string;
    type: "LOGIN" | "SSH_KEY" | "API_TOKEN" | "CERTIFICATE" | "DATABASE_PASSWORD" | "ENCRYPTION_KEY";
    name: string;
    tags: string[];
    collectionId: string;
    encryptedData: string;
    encryptedMetadata: string;
    lastAccessedAt: Date | null;
    lastAccessedBy: string | null;
    expiresAt: Date | null;
}>;
export type Secret = z.infer<typeof SecretSchema>;
export declare const SecretCollectionSchema: z.ZodObject<{
    id: z.ZodString;
    createdAt: z.ZodDate;
    updatedAt: z.ZodDate;
    organizationId: z.ZodString;
} & {
    name: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    color: z.ZodOptional<z.ZodString>;
    tags: z.ZodArray<z.ZodString, "many">;
}, "strip", z.ZodTypeAny, {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    organizationId: string;
    name: string;
    tags: string[];
    description?: string | undefined;
    color?: string | undefined;
}, {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    organizationId: string;
    name: string;
    tags: string[];
    description?: string | undefined;
    color?: string | undefined;
}>;
export type SecretCollection = z.infer<typeof SecretCollectionSchema>;
export declare const ScriptTypeSchema: z.ZodEnum<["POWERSHELL", "BASH", "PYTHON", "ANSIBLE", "TERRAFORM"]>;
export declare const ScriptSchema: z.ZodObject<{
    id: z.ZodString;
    createdAt: z.ZodDate;
    updatedAt: z.ZodDate;
    organizationId: z.ZodString;
} & {
    name: z.ZodString;
    description: z.ZodString;
    type: z.ZodEnum<["POWERSHELL", "BASH", "PYTHON", "ANSIBLE", "TERRAFORM"]>;
    content: z.ZodString;
    parameters: z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        type: z.ZodString;
        required: z.ZodBoolean;
        defaultValue: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        type: string;
        name: string;
        required: boolean;
        defaultValue?: string | undefined;
    }, {
        type: string;
        name: string;
        required: boolean;
        defaultValue?: string | undefined;
    }>, "many">;
    tags: z.ZodArray<z.ZodString, "many">;
    isActive: z.ZodBoolean;
    createdBy: z.ZodString;
}, "strip", z.ZodTypeAny, {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    organizationId: string;
    type: "POWERSHELL" | "BASH" | "PYTHON" | "ANSIBLE" | "TERRAFORM";
    isActive: boolean;
    name: string;
    tags: string[];
    description: string;
    content: string;
    parameters: {
        type: string;
        name: string;
        required: boolean;
        defaultValue?: string | undefined;
    }[];
    createdBy: string;
}, {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    organizationId: string;
    type: "POWERSHELL" | "BASH" | "PYTHON" | "ANSIBLE" | "TERRAFORM";
    isActive: boolean;
    name: string;
    tags: string[];
    description: string;
    content: string;
    parameters: {
        type: string;
        name: string;
        required: boolean;
        defaultValue?: string | undefined;
    }[];
    createdBy: string;
}>;
export type Script = z.infer<typeof ScriptSchema>;
export declare const ScriptExecutionSchema: z.ZodObject<{
    id: z.ZodString;
    createdAt: z.ZodDate;
    updatedAt: z.ZodDate;
    organizationId: z.ZodString;
} & {
    scriptId: z.ZodString;
    executedBy: z.ZodString;
    parameters: z.ZodRecord<z.ZodString, z.ZodString>;
    status: z.ZodEnum<["PENDING", "RUNNING", "COMPLETED", "FAILED", "CANCELLED"]>;
    startedAt: z.ZodNullable<z.ZodDate>;
    completedAt: z.ZodNullable<z.ZodDate>;
    output: z.ZodOptional<z.ZodString>;
    error: z.ZodOptional<z.ZodString>;
    targetAssets: z.ZodArray<z.ZodString, "many">;
}, "strip", z.ZodTypeAny, {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    organizationId: string;
    status: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED" | "CANCELLED";
    parameters: Record<string, string>;
    scriptId: string;
    executedBy: string;
    startedAt: Date | null;
    completedAt: Date | null;
    targetAssets: string[];
    output?: string | undefined;
    error?: string | undefined;
}, {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    organizationId: string;
    status: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED" | "CANCELLED";
    parameters: Record<string, string>;
    scriptId: string;
    executedBy: string;
    startedAt: Date | null;
    completedAt: Date | null;
    targetAssets: string[];
    output?: string | undefined;
    error?: string | undefined;
}>;
export type ScriptExecution = z.infer<typeof ScriptExecutionSchema>;
export declare const ComplianceFrameworkSchema: z.ZodEnum<["CIS", "NIST", "ISO27001", "SOC2", "GDPR", "HIPAA"]>;
export declare const ComplianceCheckSchema: z.ZodObject<{
    id: z.ZodString;
    createdAt: z.ZodDate;
    updatedAt: z.ZodDate;
    organizationId: z.ZodString;
} & {
    name: z.ZodString;
    description: z.ZodString;
    framework: z.ZodEnum<["CIS", "NIST", "ISO27001", "SOC2", "GDPR", "HIPAA"]>;
    category: z.ZodString;
    severity: z.ZodEnum<["LOW", "MEDIUM", "HIGH", "CRITICAL"]>;
    remediation: z.ZodString;
    isActive: z.ZodBoolean;
}, "strip", z.ZodTypeAny, {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    organizationId: string;
    isActive: boolean;
    name: string;
    description: string;
    category: string;
    framework: "CIS" | "NIST" | "ISO27001" | "SOC2" | "GDPR" | "HIPAA";
    severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
    remediation: string;
}, {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    organizationId: string;
    isActive: boolean;
    name: string;
    description: string;
    category: string;
    framework: "CIS" | "NIST" | "ISO27001" | "SOC2" | "GDPR" | "HIPAA";
    severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
    remediation: string;
}>;
export type ComplianceCheck = z.infer<typeof ComplianceCheckSchema>;
export declare const ComplianceResultSchema: z.ZodObject<{
    id: z.ZodString;
    createdAt: z.ZodDate;
    updatedAt: z.ZodDate;
    organizationId: z.ZodString;
} & {
    checkId: z.ZodString;
    assetId: z.ZodString;
    status: z.ZodEnum<["PASS", "FAIL", "WARNING", "NOT_APPLICABLE"]>;
    evidence: z.ZodOptional<z.ZodString>;
    lastCheckedAt: z.ZodDate;
    remediatedAt: z.ZodNullable<z.ZodDate>;
}, "strip", z.ZodTypeAny, {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    organizationId: string;
    status: "PASS" | "FAIL" | "WARNING" | "NOT_APPLICABLE";
    checkId: string;
    assetId: string;
    lastCheckedAt: Date;
    remediatedAt: Date | null;
    evidence?: string | undefined;
}, {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    organizationId: string;
    status: "PASS" | "FAIL" | "WARNING" | "NOT_APPLICABLE";
    checkId: string;
    assetId: string;
    lastCheckedAt: Date;
    remediatedAt: Date | null;
    evidence?: string | undefined;
}>;
export type ComplianceResult = z.infer<typeof ComplianceResultSchema>;
export declare const AlertSeveritySchema: z.ZodEnum<["INFO", "WARNING", "ERROR", "CRITICAL"]>;
export declare const AlertSchema: z.ZodObject<{
    id: z.ZodString;
    createdAt: z.ZodDate;
    updatedAt: z.ZodDate;
    organizationId: z.ZodString;
} & {
    title: z.ZodString;
    description: z.ZodString;
    severity: z.ZodEnum<["INFO", "WARNING", "ERROR", "CRITICAL"]>;
    source: z.ZodString;
    sourceId: z.ZodOptional<z.ZodString>;
    assetId: z.ZodOptional<z.ZodString>;
    isResolved: z.ZodBoolean;
    resolvedAt: z.ZodNullable<z.ZodDate>;
    resolvedBy: z.ZodNullable<z.ZodString>;
    metadata: z.ZodRecord<z.ZodString, z.ZodUnknown>;
}, "strip", z.ZodTypeAny, {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    organizationId: string;
    metadata: Record<string, unknown>;
    description: string;
    title: string;
    severity: "CRITICAL" | "WARNING" | "INFO" | "ERROR";
    source: string;
    isResolved: boolean;
    resolvedAt: Date | null;
    resolvedBy: string | null;
    assetId?: string | undefined;
    sourceId?: string | undefined;
}, {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    organizationId: string;
    metadata: Record<string, unknown>;
    description: string;
    title: string;
    severity: "CRITICAL" | "WARNING" | "INFO" | "ERROR";
    source: string;
    isResolved: boolean;
    resolvedAt: Date | null;
    resolvedBy: string | null;
    assetId?: string | undefined;
    sourceId?: string | undefined;
}>;
export type Alert = z.infer<typeof AlertSchema>;
export declare const RequestTypeSchema: z.ZodEnum<["CHANGE", "INCIDENT", "SERVICE_REQUEST", "ACCESS_REQUEST"]>;
export declare const RequestPrioritySchema: z.ZodEnum<["LOW", "MEDIUM", "HIGH", "URGENT"]>;
export declare const RequestSchema: z.ZodObject<{
    id: z.ZodString;
    createdAt: z.ZodDate;
    updatedAt: z.ZodDate;
    organizationId: z.ZodString;
} & {
    title: z.ZodString;
    description: z.ZodString;
    type: z.ZodEnum<["CHANGE", "INCIDENT", "SERVICE_REQUEST", "ACCESS_REQUEST"]>;
    priority: z.ZodEnum<["LOW", "MEDIUM", "HIGH", "URGENT"]>;
    status: z.ZodEnum<["DRAFT", "SUBMITTED", "IN_REVIEW", "APPROVED", "IN_PROGRESS", "COMPLETED", "REJECTED"]>;
    requesterId: z.ZodString;
    assigneeId: z.ZodOptional<z.ZodString>;
    submittedAt: z.ZodNullable<z.ZodDate>;
    completedAt: z.ZodNullable<z.ZodDate>;
    tags: z.ZodArray<z.ZodString, "many">;
}, "strip", z.ZodTypeAny, {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    organizationId: string;
    type: "CHANGE" | "INCIDENT" | "SERVICE_REQUEST" | "ACCESS_REQUEST";
    status: "COMPLETED" | "DRAFT" | "SUBMITTED" | "IN_REVIEW" | "APPROVED" | "IN_PROGRESS" | "REJECTED";
    tags: string[];
    description: string;
    title: string;
    completedAt: Date | null;
    priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
    requesterId: string;
    submittedAt: Date | null;
    assigneeId?: string | undefined;
}, {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    organizationId: string;
    type: "CHANGE" | "INCIDENT" | "SERVICE_REQUEST" | "ACCESS_REQUEST";
    status: "COMPLETED" | "DRAFT" | "SUBMITTED" | "IN_REVIEW" | "APPROVED" | "IN_PROGRESS" | "REJECTED";
    tags: string[];
    description: string;
    title: string;
    completedAt: Date | null;
    priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
    requesterId: string;
    submittedAt: Date | null;
    assigneeId?: string | undefined;
}>;
export type Request = z.infer<typeof RequestSchema>;
export declare const AuditActionSchema: z.ZodEnum<["CREATE", "READ", "UPDATE", "DELETE", "LOGIN", "LOGOUT", "EXPORT", "IMPORT"]>;
export declare const AuditLogSchema: z.ZodObject<{
    id: z.ZodString;
    createdAt: z.ZodDate;
    updatedAt: z.ZodDate;
    organizationId: z.ZodString;
} & {
    userId: z.ZodOptional<z.ZodString>;
    action: z.ZodEnum<["CREATE", "READ", "UPDATE", "DELETE", "LOGIN", "LOGOUT", "EXPORT", "IMPORT"]>;
    resourceType: z.ZodString;
    resourceId: z.ZodOptional<z.ZodString>;
    details: z.ZodRecord<z.ZodString, z.ZodUnknown>;
    ipAddress: z.ZodString;
    userAgent: z.ZodString;
    timestamp: z.ZodDate;
}, "strip", z.ZodTypeAny, {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    organizationId: string;
    ipAddress: string;
    userAgent: string;
    action: "LOGIN" | "CREATE" | "READ" | "UPDATE" | "DELETE" | "LOGOUT" | "EXPORT" | "IMPORT";
    resourceType: string;
    details: Record<string, unknown>;
    timestamp: Date;
    userId?: string | undefined;
    resourceId?: string | undefined;
}, {
    id: string;
    createdAt: Date;
    updatedAt: Date;
    organizationId: string;
    ipAddress: string;
    userAgent: string;
    action: "LOGIN" | "CREATE" | "READ" | "UPDATE" | "DELETE" | "LOGOUT" | "EXPORT" | "IMPORT";
    resourceType: string;
    details: Record<string, unknown>;
    timestamp: Date;
    userId?: string | undefined;
    resourceId?: string | undefined;
}>;
export type AuditLog = z.infer<typeof AuditLogSchema>;
export declare const ApiResponseSchema: <T extends z.ZodTypeAny>(dataSchema: T) => z.ZodObject<{
    success: z.ZodBoolean;
    data: z.ZodOptional<T>;
    error: z.ZodOptional<z.ZodString>;
    message: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, z.objectUtil.addQuestionMarks<z.baseObjectOutputType<{
    success: z.ZodBoolean;
    data: z.ZodOptional<T>;
    error: z.ZodOptional<z.ZodString>;
    message: z.ZodOptional<z.ZodString>;
}>, any> extends infer T_1 ? { [k in keyof T_1]: T_1[k]; } : never, z.baseObjectInputType<{
    success: z.ZodBoolean;
    data: z.ZodOptional<T>;
    error: z.ZodOptional<z.ZodString>;
    message: z.ZodOptional<z.ZodString>;
}> extends infer T_2 ? { [k_1 in keyof T_2]: T_2[k_1]; } : never>;
export type ApiResponse<T> = {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
};
export declare const PaginationSchema: z.ZodObject<{
    page: z.ZodNumber;
    limit: z.ZodNumber;
    total: z.ZodNumber;
    totalPages: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}, {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}>;
export type Pagination = z.infer<typeof PaginationSchema>;
export declare const PaginatedResponseSchema: <T extends z.ZodTypeAny>(dataSchema: T) => z.ZodObject<{
    success: z.ZodBoolean;
    data: z.ZodOptional<z.ZodObject<{
        items: z.ZodArray<T, "many">;
        pagination: z.ZodObject<{
            page: z.ZodNumber;
            limit: z.ZodNumber;
            total: z.ZodNumber;
            totalPages: z.ZodNumber;
        }, "strip", z.ZodTypeAny, {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        }, {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        }>;
    }, "strip", z.ZodTypeAny, {
        items: T["_output"][];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }, {
        items: T["_input"][];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>>;
    error: z.ZodOptional<z.ZodString>;
    message: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    success: boolean;
    message?: string | undefined;
    error?: string | undefined;
    data?: {
        items: T["_output"][];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    } | undefined;
}, {
    success: boolean;
    message?: string | undefined;
    error?: string | undefined;
    data?: {
        items: T["_input"][];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    } | undefined;
}>;
export type PaginatedResponse<T> = ApiResponse<{
    items: T[];
    pagination: Pagination;
}>;
export declare const schemas: {
    readonly User: z.ZodObject<{
        id: z.ZodString;
        createdAt: z.ZodDate;
        updatedAt: z.ZodDate;
        organizationId: z.ZodString;
    } & {
        email: z.ZodString;
        firstName: z.ZodString;
        lastName: z.ZodString;
        isActive: z.ZodBoolean;
        lastLoginAt: z.ZodNullable<z.ZodDate>;
        mfaEnabled: z.ZodBoolean;
        role: z.ZodEnum<["SUPER_ADMIN", "ORG_ADMIN", "SITE_ADMIN", "AUDITOR", "READ_ONLY", "SECRETS_ADMIN"]>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        email: string;
        firstName: string;
        lastName: string;
        isActive: boolean;
        lastLoginAt: Date | null;
        mfaEnabled: boolean;
        role: "SUPER_ADMIN" | "ORG_ADMIN" | "SITE_ADMIN" | "AUDITOR" | "READ_ONLY" | "SECRETS_ADMIN";
    }, {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        email: string;
        firstName: string;
        lastName: string;
        isActive: boolean;
        lastLoginAt: Date | null;
        mfaEnabled: boolean;
        role: "SUPER_ADMIN" | "ORG_ADMIN" | "SITE_ADMIN" | "AUDITOR" | "READ_ONLY" | "SECRETS_ADMIN";
    }>;
    readonly Organization: z.ZodObject<{
        id: z.ZodString;
        createdAt: z.ZodDate;
        updatedAt: z.ZodDate;
        organizationId: z.ZodString;
    } & {
        name: z.ZodString;
        slug: z.ZodString;
        domain: z.ZodOptional<z.ZodString>;
        settings: z.ZodRecord<z.ZodString, z.ZodUnknown>;
        isActive: z.ZodBoolean;
    }, "strip", z.ZodTypeAny, {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        isActive: boolean;
        name: string;
        slug: string;
        settings: Record<string, unknown>;
        domain?: string | undefined;
    }, {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        isActive: boolean;
        name: string;
        slug: string;
        settings: Record<string, unknown>;
        domain?: string | undefined;
    }>;
    readonly Asset: z.ZodObject<{
        id: z.ZodString;
        createdAt: z.ZodDate;
        updatedAt: z.ZodDate;
        organizationId: z.ZodString;
    } & {
        name: z.ZodString;
        type: z.ZodEnum<["SERVER", "WORKSTATION", "LAPTOP", "MOBILE_DEVICE", "NETWORK_DEVICE", "STORAGE_DEVICE", "VIRTUAL_MACHINE", "CONTAINER", "APPLICATION", "DATABASE", "SERVICE"]>;
        status: z.ZodEnum<["PROCURED", "IN_SERVICE", "MAINTENANCE", "RETIRED", "LOST", "STOLEN"]>;
        serialNumber: z.ZodOptional<z.ZodString>;
        model: z.ZodOptional<z.ZodString>;
        manufacturer: z.ZodOptional<z.ZodString>;
        location: z.ZodOptional<z.ZodString>;
        assignedTo: z.ZodOptional<z.ZodString>;
        assignedAt: z.ZodOptional<z.ZodDate>;
        purchasedAt: z.ZodOptional<z.ZodDate>;
        warrantyExpiresAt: z.ZodOptional<z.ZodDate>;
        retiredAt: z.ZodOptional<z.ZodDate>;
        tags: z.ZodArray<z.ZodString, "many">;
        metadata: z.ZodRecord<z.ZodString, z.ZodUnknown>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        type: "SERVER" | "WORKSTATION" | "LAPTOP" | "MOBILE_DEVICE" | "NETWORK_DEVICE" | "STORAGE_DEVICE" | "VIRTUAL_MACHINE" | "CONTAINER" | "APPLICATION" | "DATABASE" | "SERVICE";
        status: "PROCURED" | "IN_SERVICE" | "MAINTENANCE" | "RETIRED" | "LOST" | "STOLEN";
        name: string;
        tags: string[];
        metadata: Record<string, unknown>;
        serialNumber?: string | undefined;
        model?: string | undefined;
        manufacturer?: string | undefined;
        location?: string | undefined;
        assignedTo?: string | undefined;
        assignedAt?: Date | undefined;
        purchasedAt?: Date | undefined;
        warrantyExpiresAt?: Date | undefined;
        retiredAt?: Date | undefined;
    }, {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        type: "SERVER" | "WORKSTATION" | "LAPTOP" | "MOBILE_DEVICE" | "NETWORK_DEVICE" | "STORAGE_DEVICE" | "VIRTUAL_MACHINE" | "CONTAINER" | "APPLICATION" | "DATABASE" | "SERVICE";
        status: "PROCURED" | "IN_SERVICE" | "MAINTENANCE" | "RETIRED" | "LOST" | "STOLEN";
        name: string;
        tags: string[];
        metadata: Record<string, unknown>;
        serialNumber?: string | undefined;
        model?: string | undefined;
        manufacturer?: string | undefined;
        location?: string | undefined;
        assignedTo?: string | undefined;
        assignedAt?: Date | undefined;
        purchasedAt?: Date | undefined;
        warrantyExpiresAt?: Date | undefined;
        retiredAt?: Date | undefined;
    }>;
    readonly AssetRelationship: z.ZodObject<{
        id: z.ZodString;
        createdAt: z.ZodDate;
        updatedAt: z.ZodDate;
        organizationId: z.ZodString;
    } & {
        sourceAssetId: z.ZodString;
        targetAssetId: z.ZodString;
        relationshipType: z.ZodEnum<["DEPENDS_ON", "HOSTS", "RUNS_ON", "CONNECTS_TO", "BACKS_UP", "MONITORS"]>;
        description: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        sourceAssetId: string;
        targetAssetId: string;
        relationshipType: "DEPENDS_ON" | "HOSTS" | "RUNS_ON" | "CONNECTS_TO" | "BACKS_UP" | "MONITORS";
        description?: string | undefined;
    }, {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        sourceAssetId: string;
        targetAssetId: string;
        relationshipType: "DEPENDS_ON" | "HOSTS" | "RUNS_ON" | "CONNECTS_TO" | "BACKS_UP" | "MONITORS";
        description?: string | undefined;
    }>;
    readonly Policy: z.ZodObject<{
        id: z.ZodString;
        createdAt: z.ZodDate;
        updatedAt: z.ZodDate;
        organizationId: z.ZodString;
    } & {
        title: z.ZodString;
        content: z.ZodString;
        version: z.ZodNumber;
        isPublished: z.ZodBoolean;
        requiresAcknowledgment: z.ZodBoolean;
        publishedAt: z.ZodNullable<z.ZodDate>;
        publishedBy: z.ZodNullable<z.ZodString>;
        tags: z.ZodArray<z.ZodString, "many">;
        category: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        tags: string[];
        title: string;
        content: string;
        version: number;
        isPublished: boolean;
        requiresAcknowledgment: boolean;
        publishedAt: Date | null;
        publishedBy: string | null;
        category: string;
    }, {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        tags: string[];
        title: string;
        content: string;
        version: number;
        isPublished: boolean;
        requiresAcknowledgment: boolean;
        publishedAt: Date | null;
        publishedBy: string | null;
        category: string;
    }>;
    readonly PolicyAcknowledgment: z.ZodObject<{
        id: z.ZodString;
        createdAt: z.ZodDate;
        updatedAt: z.ZodDate;
        organizationId: z.ZodString;
    } & {
        policyId: z.ZodString;
        userId: z.ZodString;
        acknowledgedAt: z.ZodDate;
        ipAddress: z.ZodString;
        userAgent: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        policyId: string;
        userId: string;
        acknowledgedAt: Date;
        ipAddress: string;
        userAgent: string;
    }, {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        policyId: string;
        userId: string;
        acknowledgedAt: Date;
        ipAddress: string;
        userAgent: string;
    }>;
    readonly Secret: z.ZodObject<{
        id: z.ZodString;
        createdAt: z.ZodDate;
        updatedAt: z.ZodDate;
        organizationId: z.ZodString;
    } & {
        name: z.ZodString;
        type: z.ZodEnum<["LOGIN", "SSH_KEY", "API_TOKEN", "CERTIFICATE", "DATABASE_PASSWORD", "ENCRYPTION_KEY"]>;
        collectionId: z.ZodString;
        encryptedData: z.ZodString;
        encryptedMetadata: z.ZodString;
        lastAccessedAt: z.ZodNullable<z.ZodDate>;
        lastAccessedBy: z.ZodNullable<z.ZodString>;
        expiresAt: z.ZodNullable<z.ZodDate>;
        tags: z.ZodArray<z.ZodString, "many">;
    }, "strip", z.ZodTypeAny, {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        type: "LOGIN" | "SSH_KEY" | "API_TOKEN" | "CERTIFICATE" | "DATABASE_PASSWORD" | "ENCRYPTION_KEY";
        name: string;
        tags: string[];
        collectionId: string;
        encryptedData: string;
        encryptedMetadata: string;
        lastAccessedAt: Date | null;
        lastAccessedBy: string | null;
        expiresAt: Date | null;
    }, {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        type: "LOGIN" | "SSH_KEY" | "API_TOKEN" | "CERTIFICATE" | "DATABASE_PASSWORD" | "ENCRYPTION_KEY";
        name: string;
        tags: string[];
        collectionId: string;
        encryptedData: string;
        encryptedMetadata: string;
        lastAccessedAt: Date | null;
        lastAccessedBy: string | null;
        expiresAt: Date | null;
    }>;
    readonly SecretCollection: z.ZodObject<{
        id: z.ZodString;
        createdAt: z.ZodDate;
        updatedAt: z.ZodDate;
        organizationId: z.ZodString;
    } & {
        name: z.ZodString;
        description: z.ZodOptional<z.ZodString>;
        color: z.ZodOptional<z.ZodString>;
        tags: z.ZodArray<z.ZodString, "many">;
    }, "strip", z.ZodTypeAny, {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        name: string;
        tags: string[];
        description?: string | undefined;
        color?: string | undefined;
    }, {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        name: string;
        tags: string[];
        description?: string | undefined;
        color?: string | undefined;
    }>;
    readonly Script: z.ZodObject<{
        id: z.ZodString;
        createdAt: z.ZodDate;
        updatedAt: z.ZodDate;
        organizationId: z.ZodString;
    } & {
        name: z.ZodString;
        description: z.ZodString;
        type: z.ZodEnum<["POWERSHELL", "BASH", "PYTHON", "ANSIBLE", "TERRAFORM"]>;
        content: z.ZodString;
        parameters: z.ZodArray<z.ZodObject<{
            name: z.ZodString;
            type: z.ZodString;
            required: z.ZodBoolean;
            defaultValue: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            type: string;
            name: string;
            required: boolean;
            defaultValue?: string | undefined;
        }, {
            type: string;
            name: string;
            required: boolean;
            defaultValue?: string | undefined;
        }>, "many">;
        tags: z.ZodArray<z.ZodString, "many">;
        isActive: z.ZodBoolean;
        createdBy: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        type: "POWERSHELL" | "BASH" | "PYTHON" | "ANSIBLE" | "TERRAFORM";
        isActive: boolean;
        name: string;
        tags: string[];
        description: string;
        content: string;
        parameters: {
            type: string;
            name: string;
            required: boolean;
            defaultValue?: string | undefined;
        }[];
        createdBy: string;
    }, {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        type: "POWERSHELL" | "BASH" | "PYTHON" | "ANSIBLE" | "TERRAFORM";
        isActive: boolean;
        name: string;
        tags: string[];
        description: string;
        content: string;
        parameters: {
            type: string;
            name: string;
            required: boolean;
            defaultValue?: string | undefined;
        }[];
        createdBy: string;
    }>;
    readonly ScriptExecution: z.ZodObject<{
        id: z.ZodString;
        createdAt: z.ZodDate;
        updatedAt: z.ZodDate;
        organizationId: z.ZodString;
    } & {
        scriptId: z.ZodString;
        executedBy: z.ZodString;
        parameters: z.ZodRecord<z.ZodString, z.ZodString>;
        status: z.ZodEnum<["PENDING", "RUNNING", "COMPLETED", "FAILED", "CANCELLED"]>;
        startedAt: z.ZodNullable<z.ZodDate>;
        completedAt: z.ZodNullable<z.ZodDate>;
        output: z.ZodOptional<z.ZodString>;
        error: z.ZodOptional<z.ZodString>;
        targetAssets: z.ZodArray<z.ZodString, "many">;
    }, "strip", z.ZodTypeAny, {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        status: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED" | "CANCELLED";
        parameters: Record<string, string>;
        scriptId: string;
        executedBy: string;
        startedAt: Date | null;
        completedAt: Date | null;
        targetAssets: string[];
        output?: string | undefined;
        error?: string | undefined;
    }, {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        status: "PENDING" | "RUNNING" | "COMPLETED" | "FAILED" | "CANCELLED";
        parameters: Record<string, string>;
        scriptId: string;
        executedBy: string;
        startedAt: Date | null;
        completedAt: Date | null;
        targetAssets: string[];
        output?: string | undefined;
        error?: string | undefined;
    }>;
    readonly ComplianceCheck: z.ZodObject<{
        id: z.ZodString;
        createdAt: z.ZodDate;
        updatedAt: z.ZodDate;
        organizationId: z.ZodString;
    } & {
        name: z.ZodString;
        description: z.ZodString;
        framework: z.ZodEnum<["CIS", "NIST", "ISO27001", "SOC2", "GDPR", "HIPAA"]>;
        category: z.ZodString;
        severity: z.ZodEnum<["LOW", "MEDIUM", "HIGH", "CRITICAL"]>;
        remediation: z.ZodString;
        isActive: z.ZodBoolean;
    }, "strip", z.ZodTypeAny, {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        isActive: boolean;
        name: string;
        description: string;
        category: string;
        framework: "CIS" | "NIST" | "ISO27001" | "SOC2" | "GDPR" | "HIPAA";
        severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
        remediation: string;
    }, {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        isActive: boolean;
        name: string;
        description: string;
        category: string;
        framework: "CIS" | "NIST" | "ISO27001" | "SOC2" | "GDPR" | "HIPAA";
        severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
        remediation: string;
    }>;
    readonly ComplianceResult: z.ZodObject<{
        id: z.ZodString;
        createdAt: z.ZodDate;
        updatedAt: z.ZodDate;
        organizationId: z.ZodString;
    } & {
        checkId: z.ZodString;
        assetId: z.ZodString;
        status: z.ZodEnum<["PASS", "FAIL", "WARNING", "NOT_APPLICABLE"]>;
        evidence: z.ZodOptional<z.ZodString>;
        lastCheckedAt: z.ZodDate;
        remediatedAt: z.ZodNullable<z.ZodDate>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        status: "PASS" | "FAIL" | "WARNING" | "NOT_APPLICABLE";
        checkId: string;
        assetId: string;
        lastCheckedAt: Date;
        remediatedAt: Date | null;
        evidence?: string | undefined;
    }, {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        status: "PASS" | "FAIL" | "WARNING" | "NOT_APPLICABLE";
        checkId: string;
        assetId: string;
        lastCheckedAt: Date;
        remediatedAt: Date | null;
        evidence?: string | undefined;
    }>;
    readonly Alert: z.ZodObject<{
        id: z.ZodString;
        createdAt: z.ZodDate;
        updatedAt: z.ZodDate;
        organizationId: z.ZodString;
    } & {
        title: z.ZodString;
        description: z.ZodString;
        severity: z.ZodEnum<["INFO", "WARNING", "ERROR", "CRITICAL"]>;
        source: z.ZodString;
        sourceId: z.ZodOptional<z.ZodString>;
        assetId: z.ZodOptional<z.ZodString>;
        isResolved: z.ZodBoolean;
        resolvedAt: z.ZodNullable<z.ZodDate>;
        resolvedBy: z.ZodNullable<z.ZodString>;
        metadata: z.ZodRecord<z.ZodString, z.ZodUnknown>;
    }, "strip", z.ZodTypeAny, {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        metadata: Record<string, unknown>;
        description: string;
        title: string;
        severity: "CRITICAL" | "WARNING" | "INFO" | "ERROR";
        source: string;
        isResolved: boolean;
        resolvedAt: Date | null;
        resolvedBy: string | null;
        assetId?: string | undefined;
        sourceId?: string | undefined;
    }, {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        metadata: Record<string, unknown>;
        description: string;
        title: string;
        severity: "CRITICAL" | "WARNING" | "INFO" | "ERROR";
        source: string;
        isResolved: boolean;
        resolvedAt: Date | null;
        resolvedBy: string | null;
        assetId?: string | undefined;
        sourceId?: string | undefined;
    }>;
    readonly Request: z.ZodObject<{
        id: z.ZodString;
        createdAt: z.ZodDate;
        updatedAt: z.ZodDate;
        organizationId: z.ZodString;
    } & {
        title: z.ZodString;
        description: z.ZodString;
        type: z.ZodEnum<["CHANGE", "INCIDENT", "SERVICE_REQUEST", "ACCESS_REQUEST"]>;
        priority: z.ZodEnum<["LOW", "MEDIUM", "HIGH", "URGENT"]>;
        status: z.ZodEnum<["DRAFT", "SUBMITTED", "IN_REVIEW", "APPROVED", "IN_PROGRESS", "COMPLETED", "REJECTED"]>;
        requesterId: z.ZodString;
        assigneeId: z.ZodOptional<z.ZodString>;
        submittedAt: z.ZodNullable<z.ZodDate>;
        completedAt: z.ZodNullable<z.ZodDate>;
        tags: z.ZodArray<z.ZodString, "many">;
    }, "strip", z.ZodTypeAny, {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        type: "CHANGE" | "INCIDENT" | "SERVICE_REQUEST" | "ACCESS_REQUEST";
        status: "COMPLETED" | "DRAFT" | "SUBMITTED" | "IN_REVIEW" | "APPROVED" | "IN_PROGRESS" | "REJECTED";
        tags: string[];
        description: string;
        title: string;
        completedAt: Date | null;
        priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
        requesterId: string;
        submittedAt: Date | null;
        assigneeId?: string | undefined;
    }, {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        type: "CHANGE" | "INCIDENT" | "SERVICE_REQUEST" | "ACCESS_REQUEST";
        status: "COMPLETED" | "DRAFT" | "SUBMITTED" | "IN_REVIEW" | "APPROVED" | "IN_PROGRESS" | "REJECTED";
        tags: string[];
        description: string;
        title: string;
        completedAt: Date | null;
        priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
        requesterId: string;
        submittedAt: Date | null;
        assigneeId?: string | undefined;
    }>;
    readonly AuditLog: z.ZodObject<{
        id: z.ZodString;
        createdAt: z.ZodDate;
        updatedAt: z.ZodDate;
        organizationId: z.ZodString;
    } & {
        userId: z.ZodOptional<z.ZodString>;
        action: z.ZodEnum<["CREATE", "READ", "UPDATE", "DELETE", "LOGIN", "LOGOUT", "EXPORT", "IMPORT"]>;
        resourceType: z.ZodString;
        resourceId: z.ZodOptional<z.ZodString>;
        details: z.ZodRecord<z.ZodString, z.ZodUnknown>;
        ipAddress: z.ZodString;
        userAgent: z.ZodString;
        timestamp: z.ZodDate;
    }, "strip", z.ZodTypeAny, {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        ipAddress: string;
        userAgent: string;
        action: "LOGIN" | "CREATE" | "READ" | "UPDATE" | "DELETE" | "LOGOUT" | "EXPORT" | "IMPORT";
        resourceType: string;
        details: Record<string, unknown>;
        timestamp: Date;
        userId?: string | undefined;
        resourceId?: string | undefined;
    }, {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        organizationId: string;
        ipAddress: string;
        userAgent: string;
        action: "LOGIN" | "CREATE" | "READ" | "UPDATE" | "DELETE" | "LOGOUT" | "EXPORT" | "IMPORT";
        resourceType: string;
        details: Record<string, unknown>;
        timestamp: Date;
        userId?: string | undefined;
        resourceId?: string | undefined;
    }>;
};
//# sourceMappingURL=index.d.ts.map