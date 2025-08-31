# Asset Management Guide

This guide covers all the asset management features in the IT Services Platform, including automatic discovery, manual registration, and standalone agents.

## Table of Contents

1. [Asset Discovery](#asset-discovery)
2. [Standalone Asset Agent](#standalone-asset-agent)
3. [Web-Based Discovery](#web-based-discovery)
4. [Manual Asset Management](#manual-asset-management)
5. [API Endpoints](#api-endpoints)

## Asset Discovery

### Command-Line Discovery Tool

The platform includes a powerful command-line tool that can automatically discover assets on your network.

#### Usage

```bash
# Discover assets without adding them to database
cd packages/backend
pnpm discover:assets <organization-id>

# Discover and add assets to database
pnpm discover:assets <organization-id> --add
```

#### Example

```bash
# First, discover what's on your network
pnpm discover:assets cmexo43we0001np84q2mbla23

# Then add the discovered assets
pnpm discover:assets cmexo43we0001np84q2mbla23 --add
```

#### What It Discovers

- **Local Machine**: Your current workstation/server
- **Network Devices**: Devices found via ARP table (Windows)
- **Docker Containers**: Running containers on the system
- **System Information**: CPU, memory, OS details

#### Discovery Report

After running discovery, a detailed report is saved to `asset-discovery-report.json`:

```json
{
  "timestamp": "2025-08-30T10:42:01.743Z",
  "totalDiscovered": 13,
  "byType": {
    "WORKSTATION": 1,
    "NETWORK_DEVICE": 12
  },
  "assets": [...]
}
```

## Standalone Asset Agent

The standalone asset agent can be run on any device to automatically register itself with the platform.

### Setup

1. **Create Configuration**:
   ```bash
   cd packages/backend
   pnpm agent:init
   ```

2. **Edit Configuration**:
   Edit `asset-agent-config.json`:
   ```json
   {
     "apiUrl": "http://localhost:4000",
     "organizationId": "your-organization-id",
     "apiKey": "your-api-key"
   }
   ```

3. **Run the Agent**:
   ```bash
   pnpm agent:run
   ```

### Environment Variables

Alternatively, you can use environment variables:

```bash
export IT_SERVICES_API_URL="http://localhost:4000"
export IT_SERVICES_ORG_ID="your-organization-id"
export IT_SERVICES_API_KEY="your-api-key"

pnpm agent:run
```

### What the Agent Collects

- **System Information**: Hostname, OS, architecture
- **Hardware Details**: CPU model, cores, memory
- **Network Info**: IP address, MAC address
- **Serial Numbers**: BIOS serial (Windows)
- **Model Information**: Computer model (Windows)

### Deployment Options

#### 1. Manual Installation

Copy the agent files to any device and run:

```bash
# Install dependencies
npm install axios

# Run the agent
node assetAgent.js
```

#### 2. Scheduled Task (Windows)

Create a scheduled task to run the agent periodically:

```batch
schtasks /create /tn "IT Services Asset Agent" /tr "node C:\path\to\assetAgent.js" /sc daily /st 09:00
```

#### 3. Systemd Service (Linux)

Create a systemd service file:

```ini
[Unit]
Description=IT Services Asset Agent
After=network.target

[Service]
Type=oneshot
ExecStart=/usr/bin/node /opt/itservices/assetAgent.js
User=root
Environment=IT_SERVICES_API_URL=http://your-server:4000
Environment=IT_SERVICES_ORG_ID=your-org-id
Environment=IT_SERVICES_API_KEY=your-api-key

[Install]
WantedBy=multi-user.target
```

## Web-Based Discovery

The platform includes a web-based discovery interface accessible from the Assets page.

### Features

- **One-Click Discovery**: Start network discovery with a button click
- **Real-Time Status**: See discovery progress and results
- **Automatic Updates**: Results refresh automatically
- **Permission Control**: Only administrators can run discovery

### Usage

1. Navigate to the **Assets** page
2. Find the **Asset Discovery** section
3. Click **Start Discovery**
4. Wait for completion (usually 1-2 minutes)
5. View results in the **Discovery Results** section

## Manual Asset Management

### Adding Assets Manually

1. Go to the **Assets** page
2. Click **Add Asset**
3. Fill in the asset details:
   - **Name**: Asset name
   - **Type**: Server, Workstation, etc.
   - **Status**: In Service, Maintenance, etc.
   - **Location**: Physical location
   - **Tags**: Custom tags for organization

### Asset Types

- **SERVER**: Physical or virtual servers
- **WORKSTATION**: Desktop computers
- **LAPTOP**: Portable computers
- **MOBILE_DEVICE**: Phones, tablets
- **NETWORK_DEVICE**: Routers, switches
- **STORAGE_DEVICE**: NAS, SAN, external drives
- **VIRTUAL_MACHINE**: VMs, cloud instances
- **CONTAINER**: Docker, Kubernetes containers
- **APPLICATION**: Software applications
- **DATABASE**: Database servers
- **SERVICE**: Web services, APIs

### Asset Status

- **PROCURED**: Newly purchased
- **IN_SERVICE**: Active and operational
- **MAINTENANCE**: Under maintenance
- **RETIRED**: No longer in use
- **LOST**: Missing or lost
- **STOLEN**: Stolen asset

## API Endpoints

### Asset Management

```http
# Get all assets
GET /api/assets?page=1&limit=20&search=server&type=SERVER&status=IN_SERVICE

# Get asset by ID
GET /api/assets/:id

# Create asset
POST /api/assets
{
  "name": "Web Server 01",
  "type": "SERVER",
  "status": "IN_SERVICE",
  "location": "Data Center A",
  "tags": ["web", "production"]
}

# Update asset
PUT /api/assets/:id
{
  "status": "MAINTENANCE",
  "location": "Maintenance Bay"
}

# Delete asset
DELETE /api/assets/:id

# Get asset statistics
GET /api/assets/stats

# Assign asset to user
POST /api/assets/:id/assign
{
  "userId": "user-id"
}

# Unassign asset
POST /api/assets/:id/unassign
```

### Discovery API

```http
# Get discovery status
GET /api/discovery/status

# Start discovery
POST /api/discovery/start

# Get discovery results
GET /api/discovery/results
```

## Best Practices

### 1. Regular Discovery

Run asset discovery regularly to keep your inventory up-to-date:

```bash
# Add to crontab (Linux/Mac)
0 2 * * * cd /path/to/backend && pnpm discover:assets your-org-id --add

# Windows Task Scheduler
# Create a daily task at 2 AM
```

### 2. Asset Tagging

Use consistent tags for better organization:

- **Environment**: `production`, `staging`, `development`
- **Department**: `it`, `sales`, `marketing`
- **Location**: `datacenter-a`, `office-1`, `remote`
- **Purpose**: `web-server`, `database`, `backup`

### 3. Status Management

Keep asset status current:

- Update status when assets go into maintenance
- Mark assets as retired when decommissioned
- Use "Lost" status for missing assets

### 4. Security

- Use API keys for agent authentication
- Restrict discovery to authorized users only
- Audit all asset changes
- Encrypt sensitive asset data

## Troubleshooting

### Common Issues

1. **Discovery finds no assets**
   - Check network connectivity
   - Verify firewall settings
   - Ensure ARP table is populated

2. **Agent fails to register**
   - Verify API URL and credentials
   - Check network connectivity
   - Review API server logs

3. **Assets not showing in dashboard**
   - Refresh the page
   - Check browser console for errors
   - Verify API responses

### Logs

Check these locations for troubleshooting:

- **Backend logs**: `packages/backend/logs/`
- **Discovery report**: `asset-discovery-report.json`
- **Agent logs**: Console output
- **Browser console**: Frontend errors

## Support

For issues or questions:

1. Check the troubleshooting section above
2. Review the API documentation
3. Check the backend logs for errors
4. Verify your configuration settings

---

**Note**: This asset management system is designed to be scalable and can handle thousands of assets across multiple organizations. The discovery tools are optimized for Windows environments but work on Linux and macOS as well.
