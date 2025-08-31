export interface CreatePolicyData {
  title: string;
  content: string;
  category: string;
  tags?: string[];
  isPublished?: boolean;
  requiresAcknowledgment?: boolean;
}

export interface UpdatePolicyData {
  title?: string;
  content?: string;
  category?: string;
  tags?: string[];
  isPublished?: boolean;
  requiresAcknowledgment?: boolean;
}

export interface PolicyFilters {
  search?: string;
  category?: string;
  status?: string;
  page?: number;
  limit?: number;
}

export interface PolicyStats {
  total: number;
  published: number;
  draft: number;
  byCategory: {
    SECURITY: number;
    OPERATIONAL: number;
  };
  violations: number;
}

export interface PolicyViolationData {
  policyTitle: string;
  description: string;
  assetId: string;
  severity?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  remediation?: string;
}

export interface PolicyAcknowledgmentData {
  policyId: string;
  ipAddress: string;
  userAgent: string;
}
