import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

// Create axios instance with default config
const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export interface Policy {
  id: string;
  title: string;
  content: string;
  version: number;
  isPublished: boolean;
  requiresAcknowledgment: boolean;
  publishedAt?: string;
  publishedBy?: string;
  tags: string[];
  category: string;
  organizationId: string;
  createdAt: string;
  updatedAt: string;
  publishedByUser?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  acknowledgments?: PolicyAcknowledgment[];
}

export interface PolicyAcknowledgment {
  id: string;
  policyId: string;
  userId: string;
  acknowledgedAt: string;
  ipAddress: string;
  userAgent: string;
  organizationId: string;
  createdAt: string;
  updatedAt: string;
  user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}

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

export interface PolicyViolation {
  id: string;
  checkId: string;
  assetId: string;
  status: string;
  evidence?: string;
  lastCheckedAt: string;
  remediatedAt?: string;
  organizationId: string;
  createdAt: string;
  updatedAt: string;
  check: {
    id: string;
    name: string;
    description: string;
    framework: string;
    category: string;
    severity: string;
    remediation: string;
  };
  asset: {
    id: string;
    name: string;
    type: string;
    status: string;
  };
}

class PolicyService {
  /**
   * Get all policies with filters
   */
  async getPolicies(filters: PolicyFilters = {}): Promise<{
    data: Policy[];
    pagination: {
      total: number;
      pages: number;
      page: number;
      limit: number;
    };
  }> {
    const params = new URLSearchParams();
    
    if (filters.search) params.append('search', filters.search);
    if (filters.category) params.append('category', filters.category);
    if (filters.status) params.append('status', filters.status);
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());

    const response = await api.get(`/policies?${params.toString()}`);
    return {
      data: response.data.data,
      pagination: response.data.pagination,
    };
  }

  /**
   * Get policy by ID
   */
  async getPolicyById(id: string): Promise<Policy> {
    const response = await api.get(`/policies/${id}`);
    return response.data.data;
  }

  /**
   * Create a new policy
   */
  async createPolicy(data: CreatePolicyData): Promise<Policy> {
    const response = await api.post('/policies', data);
    return response.data.data;
  }

  /**
   * Update a policy
   */
  async updatePolicy(id: string, data: UpdatePolicyData): Promise<Policy> {
    const response = await api.put(`/policies/${id}`, data);
    return response.data.data;
  }

  /**
   * Delete a policy
   */
  async deletePolicy(id: string): Promise<void> {
    await api.delete(`/policies/${id}`);
  }

  /**
   * Get policy statistics
   */
  async getPolicyStats(): Promise<PolicyStats> {
    const response = await api.get('/policies/stats/overview');
    return response.data.data;
  }

  /**
   * Acknowledge a policy
   */
  async acknowledgePolicy(id: string): Promise<PolicyAcknowledgment> {
    const response = await api.post(`/policies/${id}/acknowledge`);
    return response.data.data;
  }

  /**
   * Create a policy violation
   */
  async createPolicyViolation(data: PolicyViolationData): Promise<PolicyViolation> {
    const response = await api.post('/policies/violations', data);
    return response.data.data;
  }

  /**
   * Get policy violations
   */
  async getPolicyViolations(page = 1, limit = 20): Promise<{
    data: PolicyViolation[];
    pagination: {
      total: number;
      pages: number;
      page: number;
      limit: number;
    };
  }> {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });

    const response = await api.get(`/policies/violations/list?${params.toString()}`);
    return {
      data: response.data.data,
      pagination: response.data.pagination,
    };
  }
}

export default new PolicyService();
