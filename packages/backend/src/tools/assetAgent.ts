#!/usr/bin/env node

import { exec } from 'child_process';
import { promisify } from 'util';
import * as os from 'os';
import * as fs from 'fs';
import * as path from 'path';
import axios from 'axios';

const execAsync = promisify(exec);

interface AssetInfo {
  name: string;
  type: 'SERVER' | 'WORKSTATION' | 'LAPTOP' | 'MOBILE_DEVICE' | 'NETWORK_DEVICE' | 'STORAGE_DEVICE' | 'VIRTUAL_MACHINE' | 'CONTAINER' | 'APPLICATION' | 'DATABASE' | 'SERVICE';
  status: 'PROCURED' | 'IN_SERVICE' | 'MAINTENANCE' | 'RETIRED' | 'LOST' | 'STOLEN';
  serialNumber?: string;
  model?: string;
  manufacturer?: string;
  location?: string;
  ipAddress?: string;
  macAddress?: string;
  osInfo?: string;
  tags: string[];
  metadata: Record<string, any>;
}

class AssetAgent {
  private apiUrl: string;
  private organizationId: string;
  private apiKey: string;

  constructor(apiUrl: string, organizationId: string, apiKey: string) {
    this.apiUrl = apiUrl;
    this.organizationId = organizationId;
    this.apiKey = apiKey;
  }

  async collectAssetInfo(): Promise<AssetInfo> {
    const hostname = os.hostname();
    const platform = os.platform();
    const arch = os.arch();
    const cpus = os.cpus();
    const totalMem = os.totalmem();
    const networkInterfaces = os.networkInterfaces();

    // Determine asset type
    let type: AssetInfo['type'] = 'WORKSTATION';
    if (platform === 'win32') {
      type = 'WORKSTATION';
    } else if (platform === 'linux') {
      type = 'SERVER';
    } else if (platform === 'darwin') {
      type = 'LAPTOP';
    }

    // Get manufacturer from CPU info
    const manufacturer = cpus[0]?.model.includes('Intel') ? 'Intel' : 
                        cpus[0]?.model.includes('AMD') ? 'AMD' : 'Unknown';

    // Get network info
    let ipAddress = '';
    let macAddress = '';
    
    for (const [name, interfaces] of Object.entries(networkInterfaces)) {
      if (interfaces) {
        for (const iface of interfaces) {
          if (iface.family === 'IPv4' && !iface.internal) {
            ipAddress = iface.address;
            macAddress = iface.mac;
            break;
          }
        }
        if (ipAddress) break;
      }
    }

    // Try to get serial number (Windows)
    let serialNumber = '';
    if (platform === 'win32') {
      try {
        const { stdout } = await execAsync('wmic bios get serialnumber /value');
        const match = stdout.match(/SerialNumber=([^\r\n]+)/);
        if (match) {
          serialNumber = match[1].trim();
        }
      } catch (error) {
        console.log('Could not retrieve serial number');
      }
    }

    // Try to get model info (Windows)
    let model = '';
    if (platform === 'win32') {
      try {
        const { stdout } = await execAsync('wmic computersystem get model /value');
        const match = stdout.match(/Model=([^\r\n]+)/);
        if (match) {
          model = match[1].trim();
        }
      } catch (error) {
        console.log('Could not retrieve model info');
      }
    }

    return {
      name: hostname,
      type,
      status: 'IN_SERVICE',
      serialNumber: serialNumber || undefined,
      model: model || `${platform} ${arch}`,
      manufacturer,
      location: 'Auto-discovered',
      ipAddress: ipAddress || undefined,
      macAddress: macAddress || undefined,
      osInfo: `${platform} ${os.release()}`,
      tags: ['agent', 'auto-registered', platform, 'discovered'],
      metadata: {
        cpuModel: cpus[0]?.model,
        cpuCores: cpus.length,
        totalMemory: totalMem,
        platform,
        arch,
        hostname,
        networkInterfaces: Object.keys(networkInterfaces),
        agentVersion: '1.0.0',
        registrationTime: new Date().toISOString(),
      }
    };
  }

  async registerAsset(assetInfo: AssetInfo): Promise<boolean> {
    try {
      const response = await axios.post(`${this.apiUrl}/api/assets`, assetInfo, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
          'X-Organization-ID': this.organizationId,
        },
        timeout: 10000,
      });

      if (response.data.success) {
        console.log(`✅ Asset registered successfully: ${assetInfo.name}`);
        return true;
      } else {
        console.error(`❌ Registration failed: ${response.data.message}`);
        return false;
      }
    } catch (error: any) {
      if (error.response?.status === 409) {
        console.log(`ℹ️ Asset already exists: ${assetInfo.name}`);
        return true;
      } else {
        console.error(`❌ Registration error: ${error.message}`);
        return false;
      }
    }
  }

  async run(): Promise<void> {
    console.log('🔍 IT Services Asset Agent');
    console.log('==========================');
    
    try {
      console.log('\n📋 Collecting asset information...');
      const assetInfo = await this.collectAssetInfo();
      
      console.log(`\n📊 Asset Details:`);
      console.log(`  Name: ${assetInfo.name}`);
      console.log(`  Type: ${assetInfo.type}`);
      console.log(`  OS: ${assetInfo.osInfo}`);
      console.log(`  IP: ${assetInfo.ipAddress || 'Unknown'}`);
      console.log(`  MAC: ${assetInfo.macAddress || 'Unknown'}`);
      console.log(`  Manufacturer: ${assetInfo.manufacturer}`);
      console.log(`  Model: ${assetInfo.model}`);
      
      console.log('\n🚀 Registering asset with IT Services platform...');
      const success = await this.registerAsset(assetInfo);
      
      if (success) {
        console.log('\n✅ Asset registration completed successfully!');
        console.log('   The asset is now managed by your IT Services platform.');
      } else {
        console.log('\n❌ Asset registration failed.');
        console.log('   Please check your configuration and try again.');
        process.exit(1);
      }
      
    } catch (error) {
      console.error('\n❌ Error during asset registration:', error);
      process.exit(1);
    }
  }
}

// Configuration
const CONFIG_FILE = path.join(process.cwd(), 'asset-agent-config.json');

interface AgentConfig {
  apiUrl: string;
  organizationId: string;
  apiKey: string;
}

function loadConfig(): AgentConfig {
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      const config = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
      return config;
    }
  } catch (error) {
    console.error('Error loading config file:', error);
  }

  // Default config (you should create a config file)
  return {
    apiUrl: process.env.IT_SERVICES_API_URL || 'http://localhost:4000',
    organizationId: process.env.IT_SERVICES_ORG_ID || '',
    apiKey: process.env.IT_SERVICES_API_KEY || '',
  };
}

function createConfigTemplate(): void {
  const template = {
    apiUrl: 'http://localhost:4000',
    organizationId: 'your-organization-id-here',
    apiKey: 'your-api-key-here',
  };

  fs.writeFileSync(CONFIG_FILE, JSON.stringify(template, null, 2));
  console.log(`📝 Configuration template created: ${CONFIG_FILE}`);
  console.log('Please edit this file with your actual configuration values.');
}

async function main() {
  const args = process.argv.slice(2);
  
  if (args.includes('--help') || args.includes('-h')) {
    console.log('IT Services Asset Agent');
    console.log('=======================');
    console.log('');
    console.log('Usage:');
    console.log('  node assetAgent.js                    # Run with config file');
    console.log('  node assetAgent.js --init             # Create config template');
    console.log('  node assetAgent.js --help             # Show this help');
    console.log('');
    console.log('Environment Variables:');
    console.log('  IT_SERVICES_API_URL      # API server URL');
    console.log('  IT_SERVICES_ORG_ID       # Organization ID');
    console.log('  IT_SERVICES_API_KEY      # API key for authentication');
    console.log('');
    console.log('Configuration File:');
    console.log('  Create asset-agent-config.json in the same directory');
    console.log('  or use environment variables for configuration.');
    return;
  }

  if (args.includes('--init')) {
    createConfigTemplate();
    return;
  }

  const config = loadConfig();
  
  if (!config.organizationId || !config.apiKey) {
    console.error('❌ Missing configuration!');
    console.log('');
    console.log('Please either:');
    console.log('1. Create a config file: node assetAgent.js --init');
    console.log('2. Set environment variables:');
    console.log('   IT_SERVICES_API_URL=http://localhost:4000');
    console.log('   IT_SERVICES_ORG_ID=your-org-id');
    console.log('   IT_SERVICES_API_KEY=your-api-key');
    process.exit(1);
  }

  const agent = new AssetAgent(config.apiUrl, config.organizationId, config.apiKey);
  await agent.run();
}

if (require.main === module) {
  main().catch(console.error);
}

export { AssetAgent, AssetInfo };
