// Define types locally to avoid importing from @prisma/client
export type AssetType = 'SERVER' | 'WORKSTATION' | 'LAPTOP' | 'MOBILE_DEVICE' | 'NETWORK_DEVICE' | 'STORAGE_DEVICE' | 'VIRTUAL_MACHINE' | 'CONTAINER' | 'APPLICATION' | 'DATABASE' | 'SERVICE';
export type AssetStatus = 'PROCURED' | 'IN_SERVICE' | 'MAINTENANCE' | 'RETIRED' | 'LOST' | 'STOLEN';

export interface Asset {
  id: string;
  name: string;
  type: AssetType;
  status: AssetStatus;
  serialNumber?: string;
  model?: string;
  manufacturer?: string;
  location?: string;
  assignedTo?: string;
  assignedAt?: string;
  purchasedAt?: string;
  warrantyExpiresAt?: string;
  retiredAt?: string;
  tags: string[];
  metadata: Record<string, any>;
  organizationId: string;
  createdAt: string;
  updatedAt: string;
  assignedUser?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}

export interface CreateAssetData {
  name: string;
  type: AssetType;
  status?: AssetStatus;
  serialNumber?: string;
  model?: string;
  manufacturer?: string;
  location?: string;
  assignedTo?: string;
  purchasedAt?: string;
  warrantyExpiresAt?: string;
  tags?: string[];
  metadata?: Record<string, any>;
}

export interface UpdateAssetData extends Partial<CreateAssetData> {
  id: string;
}

export interface AssetFilters {
  search?: string;
  type?: AssetType;
  status?: AssetStatus;
  location?: string;
  assignedTo?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface AssetStats {
  total: number;
  byType: Record<AssetType, number>;
  byStatus: Record<AssetStatus, number>;
  byLocation: Record<string, number>;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

// Helper function to handle API calls
async function apiCall<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const token = localStorage.getItem('accessToken');
  
  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
    const data = await response.json();

    if (response.status === 401) {
      // Token expired, try to refresh
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) {
        try {
          const refreshResponse = await fetch(`${API_BASE_URL.replace('/api', '')}/auth/refresh`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken }),
          });
          
          if (refreshResponse.ok) {
            const refreshData = await refreshResponse.json();
            localStorage.setItem('accessToken', refreshData.data.accessToken);
            localStorage.setItem('refreshToken', refreshData.data.refreshToken);
            
            // Retry the original request with new token
            const newToken = refreshData.data.accessToken;
            const retryConfig: RequestInit = {
              ...config,
              headers: {
                ...config.headers,
                Authorization: `Bearer ${newToken}`,
              },
            };
            
            const retryResponse = await fetch(`${API_BASE_URL}${endpoint}`, retryConfig);
            const retryData = await retryResponse.json();
            
            if (!retryResponse.ok) {
              throw new Error(retryData.message || `HTTP error! status: ${retryResponse.status}`);
            }
            
            return retryData;
          }
        } catch (refreshError) {
          // Refresh failed, redirect to login
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          window.location.href = '/login';
          throw new Error('Authentication failed');
        }
      }
    }

    if (!response.ok) {
      throw new Error(data.message || `HTTP error! status: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error('API call failed:', error);
    throw error;
  }
}

export const assetService = {
  /**
   * Get all assets with filtering and pagination
   */
  async getAssets(filters: AssetFilters = {}): Promise<PaginatedResponse<Asset>> {
    const params = new URLSearchParams();
    
    if (filters.search) params.append('search', filters.search);
    if (filters.type) params.append('type', filters.type);
    if (filters.status) params.append('status', filters.status);
    if (filters.location) params.append('location', filters.location);
    if (filters.assignedTo) params.append('assignedTo', filters.assignedTo);
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());
    if (filters.sortBy) params.append('sortBy', filters.sortBy);
    if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);

    const response = await apiCall<{ assets: Asset[]; pagination: { page: number; limit: number; total: number; pages: number } }>(`/assets?${params.toString()}`);
    return {
      data: response.data.assets,
      pagination: response.data.pagination,
    };
  },

  /**
   * Get asset statistics
   */
  async getAssetStats(): Promise<AssetStats> {
    const response = await apiCall<AssetStats>('/assets/stats');
    return response.data;
  },

  /**
   * Get asset by ID
   */
  async getAssetById(id: string): Promise<Asset> {
    const response = await apiCall<Asset>(`/assets/${id}`);
    return response.data;
  },

  /**
   * Create new asset
   */
  async createAsset(data: CreateAssetData): Promise<Asset> {
    const response = await apiCall<Asset>('/assets', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return response.data;
  },

  /**
   * Update asset
   */
  async updateAsset(data: UpdateAssetData): Promise<Asset> {
    const { id, ...updateData } = data;
    const response = await apiCall<Asset>(`/assets/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updateData),
    });
    return response.data;
  },

  /**
   * Delete asset
   */
  async deleteAsset(id: string): Promise<void> {
    await apiCall<void>(`/assets/${id}`, {
      method: 'DELETE',
    });
  },

  /**
   * Assign asset to user
   */
  async assignAsset(assetId: string, userId: string): Promise<Asset> {
    const response = await apiCall<Asset>(`/assets/${assetId}/assign`, {
      method: 'POST',
      body: JSON.stringify({ userId }),
    });
    return response.data;
  },

  /**
   * Unassign asset from user
   */
  async unassignAsset(assetId: string): Promise<Asset> {
    const response = await apiCall<Asset>(`/assets/${assetId}/unassign`, {
      method: 'POST',
    });
    return response.data;
  },

  /**
   * Get assets assigned to a specific user
   */
  async getAssetsByUser(userId: string): Promise<Asset[]> {
    const response = await apiCall<Asset[]>(`/assets/user/${userId}`);
    return response.data;
  },
};

export default assetService;
