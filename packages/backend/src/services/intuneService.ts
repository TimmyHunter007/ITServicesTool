import axios from 'axios';
import { Asset, AssetType, AssetStatus } from '@prisma/client';

export interface IntuneDevice {
  id: string;
  deviceName: string;
  manufacturer: string;
  model: string;
  serialNumber: string;
  userPrincipalName?: string;
  lastSyncDateTime: string;
  osVersion: string;
  osDescription: string;
  managementState: string;
  enrollmentState: string;
  deviceCategoryDisplayName?: string;
  complianceState: string;
  isEncrypted: boolean;
  userDisplayName?: string;
  hardwareManufacturer: string;
  hardwareModel: string;
  totalStorageSpaceInBytes?: number;
  freeStorageSpaceInBytes?: number;
  managedDeviceOwnerType: string;
  deviceEnrollmentType: string;
  activationLockBypassCode?: string;
  emailAddress?: string;
  azureADDeviceId?: string;
  deviceRegistrationState: string;
  deviceCategoryDisplayName?: string;
  isSupervised: boolean;
  exchangeLastSuccessfulSyncDateTime?: string;
  exchangeAccessState: string;
  exchangeAccessStateReason: string;
  remoteAssistanceSessionUrl?: string;
  remoteAssistanceSessionErrorDetails?: string;
  isEncrypted: boolean;
  userPrincipalName?: string;
  model: string;
  manufacturer: string;
  imei?: string;
  complianceGracePeriodExpirationDateTime?: string;
  serialNumber: string;
  phoneNumber?: string;
  androidSecurityPatchLevel?: string;
  userDisplayName?: string;
  configurationManagerClientEnabledFeatures?: {
    inventory: boolean;
    modernApps: boolean;
    resourceAccess: boolean;
    deviceConfiguration: boolean;
    compliancePolicy: boolean;
    windowsUpdateForBusiness: boolean;
    endpointProtection: boolean;
    officeApps: boolean;
  };
  wiFiMacAddress?: string;
  deviceHealthThreatLevel: string;
  usersLoggedOn?: Array<{
    userId: string;
    lastLogOnDateTime: string;
  }>;
  model: string;
  manufacturer: string;
  imei?: string;
  complianceGracePeriodExpirationDateTime?: string;
  serialNumber: string;
  phoneNumber?: string;
  androidSecurityPatchLevel?: string;
  userDisplayName?: string;
  configurationManagerClientEnabledFeatures?: {
    inventory: boolean;
    modernApps: boolean;
    resourceAccess: boolean;
    deviceConfiguration: boolean;
    compliancePolicy: boolean;
    windowsUpdateForBusiness: boolean;
    endpointProtection: boolean;
    officeApps: boolean;
  };
  wiFiMacAddress?: string;
  deviceHealthThreatLevel: string;
  usersLoggedOn?: Array<{
    userId: string;
    lastLogOnDateTime: string;
  }>;
}

export interface IntuneIntegrationConfig {
  tenantId: string;
  clientId: string;
  clientSecret: string;
  baseUrl: string;
}

export class IntuneService {
  private config: IntuneIntegrationConfig;
  private accessToken: string | null = null;
  private tokenExpiry: Date | null = null;

  constructor(config: IntuneIntegrationConfig) {
    this.config = config;
  }

  /**
   * Get access token for Microsoft Graph API
   */
  private async getAccessToken(): Promise<string> {
    if (this.accessToken && this.tokenExpiry && new Date() < this.tokenExpiry) {
      return this.accessToken;
    }

    const tokenUrl = `https://login.microsoftonline.com/${this.config.tenantId}/oauth2/v2.0/token`;
    
    const response = await axios.post(tokenUrl, {
      client_id: this.config.clientId,
      client_secret: this.config.clientSecret,
      scope: 'https://graph.microsoft.com/.default',
      grant_type: 'client_credentials',
    });

    this.accessToken = response.data.access_token;
    this.tokenExpiry = new Date(Date.now() + (response.data.expires_in * 1000));
    
    return this.accessToken;
  }

  /**
   * Get all managed devices from Intune
   */
  async getManagedDevices(): Promise<IntuneDevice[]> {
    const token = await this.getAccessToken();
    
    const response = await axios.get(
      'https://graph.microsoft.com/v1.0/deviceManagement/managedDevices',
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        params: {
          $select: 'id,deviceName,manufacturer,model,serialNumber,userPrincipalName,lastSyncDateTime,osVersion,osDescription,managementState,enrollmentState,deviceCategoryDisplayName,complianceState,isEncrypted,userDisplayName,hardwareManufacturer,hardwareModel,totalStorageSpaceInBytes,freeStorageSpaceInBytes,managedDeviceOwnerType,deviceEnrollmentType,activationLockBypassCode,emailAddress,azureADDeviceId,deviceRegistrationState,isSupervised,exchangeLastSuccessfulSyncDateTime,exchangeAccessState,exchangeAccessStateReason,remoteAssistanceSessionUrl,remoteAssistanceSessionErrorDetails,complianceGracePeriodExpirationDateTime,phoneNumber,androidSecurityPatchLevel,configurationManagerClientEnabledFeatures,wiFiMacAddress,deviceHealthThreatLevel,usersLoggedOn',
          $top: 999,
        },
      }
    );

    return response.data.value;
  }

  /**
   * Convert Intune device to Asset format
   */
  private convertIntuneDeviceToAsset(device: IntuneDevice, organizationId: string): Partial<Asset> {
    // Determine asset type based on device characteristics
    let assetType: AssetType = AssetType.UNKNOWN;
    
    if (device.osDescription?.toLowerCase().includes('windows')) {
      assetType = AssetType.DESKTOP;
    } else if (device.osDescription?.toLowerCase().includes('ios') || device.osDescription?.toLowerCase().includes('android')) {
      assetType = AssetType.MOBILE_DEVICE;
    } else if (device.osDescription?.toLowerCase().includes('macos')) {
      assetType = AssetType.LAPTOP;
    }

    // Determine status based on management state
    let status: AssetStatus = AssetStatus.PROCURED;
    if (device.managementState === 'managed') {
      status = AssetStatus.ACTIVE;
    } else if (device.enrollmentState === 'enrolled') {
      status = AssetStatus.ACTIVE;
    }

    return {
      name: device.deviceName || `Unknown Device (${device.id})`,
      type: assetType,
      status: status,
      serialNumber: device.serialNumber,
      model: device.model || device.hardwareModel,
      manufacturer: device.manufacturer || device.hardwareManufacturer,
      location: device.deviceCategoryDisplayName || 'Unknown',
      assignedTo: device.userPrincipalName || device.userDisplayName,
      organizationId: organizationId,
      // Store Intune-specific data in metadata
      metadata: {
        intuneId: device.id,
        osVersion: device.osVersion,
        osDescription: device.osDescription,
        managementState: device.managementState,
        enrollmentState: device.enrollmentState,
        complianceState: device.complianceState,
        isEncrypted: device.isEncrypted,
        lastSyncDateTime: device.lastSyncDateTime,
        azureADDeviceId: device.azureADDeviceId,
        deviceEnrollmentType: device.deviceEnrollmentType,
        managedDeviceOwnerType: device.managedDeviceOwnerType,
        deviceHealthThreatLevel: device.deviceHealthThreatLevel,
        totalStorageSpaceInBytes: device.totalStorageSpaceInBytes,
        freeStorageSpaceInBytes: device.freeStorageSpaceInBytes,
        usersLoggedOn: device.usersLoggedOn,
      },
    };
  }

  /**
   * Sync devices from Intune to local database
   */
  async syncDevicesFromIntune(organizationId: string): Promise<{
    total: number;
    created: number;
    updated: number;
    errors: number;
  }> {
    try {
      const devices = await this.getManagedDevices();
      let created = 0;
      let updated = 0;
      let errors = 0;

      for (const device of devices) {
        try {
          const assetData = this.convertIntuneDeviceToAsset(device, organizationId);
          
          // Check if asset already exists by Intune ID
          const existingAsset = await prisma.asset.findFirst({
            where: {
              organizationId,
              metadata: {
                path: ['intuneId'],
                equals: device.id,
              },
            },
          });

          if (existingAsset) {
            // Update existing asset
            await prisma.asset.update({
              where: { id: existingAsset.id },
              data: assetData,
            });
            updated++;
          } else {
            // Create new asset
            await prisma.asset.create({
              data: assetData as any,
            });
            created++;
          }
        } catch (error) {
          console.error(`Error processing device ${device.deviceName}:`, error);
          errors++;
        }
      }

      return {
        total: devices.length,
        created,
        updated,
        errors,
      };
    } catch (error) {
      throw new Error(`Failed to sync devices from Intune: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get device compliance information
   */
  async getDeviceCompliance(deviceId: string): Promise<any> {
    const token = await this.getAccessToken();
    
    const response = await axios.get(
      `https://graph.microsoft.com/v1.0/deviceManagement/managedDevices/${deviceId}/deviceCompliancePolicyStates`,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data.value;
  }

  /**
   * Get device configuration profiles
   */
  async getDeviceConfiguration(deviceId: string): Promise<any> {
    const token = await this.getAccessToken();
    
    const response = await axios.get(
      `https://graph.microsoft.com/v1.0/deviceManagement/managedDevices/${deviceId}/deviceConfigurationStates`,
      {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data.value;
  }
}
