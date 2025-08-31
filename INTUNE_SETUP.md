# Microsoft Intune Integration Setup

This guide explains how to set up the Microsoft Intune integration to automatically sync managed devices into your IT Services asset management system.

## Prerequisites

1. **Azure Active Directory Tenant** with Microsoft Intune enabled
2. **Azure App Registration** with appropriate permissions
3. **Microsoft Graph API access**

## Step 1: Create Azure App Registration

1. Go to [Azure Portal](https://portal.azure.com)
2. Navigate to **Azure Active Directory** > **App registrations**
3. Click **New registration**
4. Fill in the details:
   - **Name**: IT Services Asset Management
   - **Supported account types**: Accounts in this organizational directory only
   - **Redirect URI**: Web - `http://localhost:4000/auth/callback`

## Step 2: Configure API Permissions

1. In your app registration, go to **API permissions**
2. Click **Add a permission**
3. Select **Microsoft Graph**
4. Choose **Application permissions**
5. Add the following permissions:
   - `DeviceManagementManagedDevices.Read.All`
   - `DeviceManagementConfiguration.Read.All`
   - `DeviceManagementServiceConfig.Read.All`

6. Click **Grant admin consent** for your organization

## Step 3: Create Client Secret

1. In your app registration, go to **Certificates & secrets**
2. Click **New client secret**
3. Add a description and choose expiration
4. **Copy the secret value** (you won't see it again)

## Step 4: Get Tenant ID and Client ID

1. **Tenant ID**: Found in your app registration overview page
2. **Client ID**: Found in your app registration overview page (Application ID)

## Step 5: Configure Environment Variables

Add the following to your `.env` file:

```env
# Microsoft Intune Integration
INTUNE_TENANT_ID="your-azure-tenant-id"
INTUNE_CLIENT_ID="your-azure-app-client-id"
INTUNE_CLIENT_SECRET="your-azure-app-client-secret"
```

## Step 6: Test the Integration

1. Start your backend server
2. Go to the Assets page in your application
3. Click the **"Sync Intune"** button
4. Check the console for any error messages

## Features

### Automatic Device Discovery
- Syncs all managed devices from Intune
- Automatically categorizes devices by type (Desktop, Laptop, Mobile, etc.)
- Preserves Intune metadata for detailed information

### Device Information Retrieved
- Device name, manufacturer, model
- Serial number and hardware details
- Operating system information
- Management and enrollment status
- Compliance state
- User assignment
- Storage information
- Last sync timestamps

### Compliance Integration
- Device compliance policy states
- Configuration profile information
- Security status and encryption details

## API Endpoints

### Sync Devices
```
POST /api/intune/sync
```
Syncs all devices from Intune to your local database.

### Get Device Details
```
GET /api/intune/device/:assetId
```
Gets detailed Intune information for a specific asset.

### Get Sync Status
```
GET /api/intune/status
```
Gets the current sync status and configuration.

## Troubleshooting

### Common Issues

1. **Authentication Errors**
   - Verify your tenant ID, client ID, and client secret
   - Ensure admin consent has been granted for the API permissions

2. **Permission Errors**
   - Check that your app has the required Microsoft Graph permissions
   - Verify that Intune is enabled in your tenant

3. **No Devices Found**
   - Ensure you have managed devices in Intune
   - Check that the devices are properly enrolled

### Debug Information

Check the backend logs for detailed error messages. The integration will log:
- Authentication attempts
- API calls to Microsoft Graph
- Device processing results
- Sync statistics

## Security Considerations

- Store client secrets securely
- Use environment variables for configuration
- Regularly rotate client secrets
- Monitor API usage and permissions
- Implement proper access controls in your application

## Support

For issues with:
- **Azure/Intune setup**: Contact your Azure administrator
- **Integration issues**: Check the application logs and API responses
- **Permission problems**: Verify app registration and consent settings
