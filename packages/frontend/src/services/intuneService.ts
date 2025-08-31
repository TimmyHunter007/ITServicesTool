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

export interface IntuneSyncResult {
  total: number;
  created: number;
  updated: number;
  errors: number;
}

export interface IntuneStatus {
  intuneAssetsCount: number;
  lastSync: string | null;
  configStatus: {
    tenantId: boolean;
    clientId: boolean;
    clientSecret: boolean;
  };
}

export interface IntuneDeviceDetails {
  asset: any;
  compliance: any[];
  configuration: any[];
}

class IntuneService {
  /**
   * Sync devices from Intune
   */
  async syncDevices(): Promise<IntuneSyncResult> {
    const response = await api.post('/intune/sync');
    return response.data.data;
  }

  /**
   * Get Intune sync status
   */
  async getStatus(): Promise<IntuneStatus> {
    const response = await api.get('/intune/status');
    return response.data.data;
  }

  /**
   * Get Intune device details for a specific asset
   */
  async getDeviceDetails(assetId: string): Promise<IntuneDeviceDetails> {
    const response = await api.get(`/intune/device/${assetId}`);
    return response.data.data;
  }
}

export default new IntuneService();
