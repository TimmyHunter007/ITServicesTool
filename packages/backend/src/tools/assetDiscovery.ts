#!/usr/bin/env node

import { PrismaClient } from '@prisma/client';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as os from 'os';
import * as fs from 'fs';
import * as path from 'path';

const execAsync = promisify(exec);
const prisma = new PrismaClient();

interface DiscoveredAsset {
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

class AssetDiscovery {
  private organizationId: string;

  constructor(organizationId: string) {
    this.organizationId = organizationId;
  }

  async discoverLocalAssets(): Promise<DiscoveredAsset[]> {
    const assets: DiscoveredAsset[] = [];

    // Discover local machine
    const localAsset = await this.discoverLocalMachine();
    if (localAsset) {
      assets.push(localAsset);
    }

    // Discover network devices (Windows)
    if (process.platform === 'win32') {
      const networkAssets = await this.discoverWindowsNetwork();
      assets.push(...networkAssets);
    }

    // Discover Docker containers
    const dockerAssets = await this.discoverDockerContainers();
    assets.push(...dockerAssets);

    return assets;
  }

  private async discoverLocalMachine(): Promise<DiscoveredAsset | null> {
    try {
      const hostname = os.hostname();
      const platform = os.platform();
      const arch = os.arch();
      const cpus = os.cpus();
      const totalMem = os.totalmem();

      let type: DiscoveredAsset['type'] = 'WORKSTATION';
      if (platform === 'win32') {
        type = 'WORKSTATION';
      } else if (platform === 'linux') {
        type = 'SERVER';
      } else if (platform === 'darwin') {
        type = 'LAPTOP';
      }

      const manufacturer = cpus[0]?.model.includes('Intel') ? 'Intel' : 
                          cpus[0]?.model.includes('AMD') ? 'AMD' : 'Unknown';

             // Get MAC address for local machine
       let macAddress: string | undefined;
       try {
         if (platform === 'win32') {
           const { stdout } = await execAsync('getmac /fo csv /nh');
           const lines = stdout.split('\n');
           for (const line of lines) {
             // Look for the first valid MAC address (not media disconnected)
             const match = line.match(/"([0-9A-Fa-f-]+)"/);
             if (match && !line.includes('Media disconnected')) {
               macAddress = match[1].replace(/-/g, ':').toUpperCase();
               break;
             }
           }
         } else if (platform === 'linux') {
          const { stdout } = await execAsync('ip link show');
          const lines = stdout.split('\n');
          for (const line of lines) {
            const match = line.match(/link\/ether ([0-9a-f:]+)/i);
            if (match) {
              macAddress = match[1].toUpperCase();
              break;
            }
          }
        } else if (platform === 'darwin') {
          const { stdout } = await execAsync('ifconfig en0');
          const match = stdout.match(/ether ([0-9a-f:]+)/i);
          if (match) {
            macAddress = match[1].toUpperCase();
          }
        }
      } catch (error) {
        console.warn('Could not get MAC address for local machine:', error);
      }

      return {
        name: hostname,
        type,
        status: 'IN_SERVICE',
        model: `${platform} ${arch}`,
        manufacturer,
        location: 'Local',
        macAddress,
        osInfo: `${platform} ${os.release()}`,
        tags: ['discovered', 'local', platform],
        metadata: {
          cpuModel: cpus[0]?.model,
          cpuCores: cpus.length,
          totalMemory: totalMem,
          platform,
          arch,
        }
      };
    } catch (error) {
      console.error('Error discovering local machine:', error);
      return null;
    }
  }

  private async discoverWindowsNetwork(): Promise<DiscoveredAsset[]> {
    const assets: DiscoveredAsset[] = [];

    try {
      // Use arp to discover network devices
      const { stdout } = await execAsync('arp -a');
      const lines = stdout.split('\n');

      for (const line of lines) {
        if (line.includes('dynamic') || line.includes('static')) {
          const parts = line.trim().split(/\s+/);
          if (parts.length >= 2) {
            const ipAddress = parts[0];
            const macAddress = parts[1];

            // Skip broadcast and multicast addresses
            if (ipAddress.startsWith('224.') || ipAddress.startsWith('255.') || 
                ipAddress === '0.0.0.0' || ipAddress === '127.0.0.1') {
              continue;
            }

            assets.push({
              name: `Network Device - ${ipAddress}`,
              type: 'NETWORK_DEVICE',
              status: 'IN_SERVICE',
              location: 'Network',
              ipAddress,
              macAddress,
              tags: ['discovered', 'network', 'arp'],
              metadata: {
                discoveryMethod: 'arp',
                ipAddress,
                macAddress,
              }
            });
          }
        }
      }
    } catch (error) {
      console.error('Error discovering Windows network:', error);
    }

    return assets;
  }

  private async discoverDockerContainers(): Promise<DiscoveredAsset[]> {
    const assets: DiscoveredAsset[] = [];

    try {
      const { stdout } = await execAsync('docker ps --format "table {{.Names}}\t{{.Image}}\t{{.Status}}\t{{.Ports}}"');
      const lines = stdout.split('\n').slice(1); // Skip header

      for (const line of lines) {
        if (line.trim()) {
          const parts = line.split('\t');
          if (parts.length >= 4) {
            const name = parts[0];
            const image = parts[1];
            const status = parts[2];
            const ports = parts[3];

            assets.push({
              name: `Container - ${name}`,
              type: 'CONTAINER',
              status: status.includes('Up') ? 'IN_SERVICE' : 'MAINTENANCE',
              model: image,
              manufacturer: 'Docker',
              location: 'Local',
              tags: ['discovered', 'container', 'docker'],
              metadata: {
                containerName: name,
                image,
                status,
                ports,
                discoveryMethod: 'docker',
              }
            });
          }
        }
      }
    } catch (error) {
      console.error('Error discovering Docker containers:', error);
    }

    return assets;
  }

  async addAssetsToDatabase(assets: DiscoveredAsset[]): Promise<void> {
    console.log(`\nAdding ${assets.length} discovered assets to database...`);

    for (const asset of assets) {
      try {
        const existingAsset = await prisma.asset.findFirst({
          where: {
            name: asset.name,
            organizationId: this.organizationId,
          }
        });

        if (existingAsset) {
          console.log(`Asset "${asset.name}" already exists, skipping...`);
          continue;
        }

        const newAsset = await prisma.asset.create({
          data: {
            name: asset.name,
            type: asset.type,
            status: asset.status,
            serialNumber: asset.serialNumber,
            model: asset.model,
            manufacturer: asset.manufacturer,
            location: asset.location,
            tags: asset.tags,
            metadata: asset.metadata,
            organizationId: this.organizationId,
          }
        });

        console.log(`✅ Added asset: ${newAsset.name} (${newAsset.type})`);
      } catch (error) {
        console.error(`❌ Failed to add asset "${asset.name}":`, error);
      }
    }
  }

  async generateDiscoveryReport(assets: DiscoveredAsset[]): Promise<void> {
    const report = {
      timestamp: new Date().toISOString(),
      totalDiscovered: assets.length,
      byType: assets.reduce((acc, asset) => {
        acc[asset.type] = (acc[asset.type] || 0) + 1;
        return acc;
      }, {} as Record<string, number>),
      assets: assets.map(asset => ({
        name: asset.name,
        type: asset.type,
        status: asset.status,
        location: asset.location,
        tags: asset.tags,
      }))
    };

    const reportPath = path.join(process.cwd(), 'asset-discovery-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    console.log(`\n📄 Discovery report saved to: ${reportPath}`);
  }
}

async function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log('Usage: node assetDiscovery.js <organization-id>');
    console.log('Example: node assetDiscovery.js cmexo43we0001np84q2mbla23');
    process.exit(1);
  }

  const organizationId = args[0];

  try {
    // Verify organization exists
    const organization = await prisma.organization.findUnique({
      where: { id: organizationId }
    });

    if (!organization) {
      console.error(`❌ Organization with ID "${organizationId}" not found`);
      process.exit(1);
    }

    console.log(`🔍 Starting asset discovery for organization: ${organization.name}`);
    
    const discovery = new AssetDiscovery(organizationId);
    
    console.log('\n🔍 Discovering assets...');
    const assets = await discovery.discoverLocalAssets();
    
    console.log(`\n📊 Discovery Results:`);
    console.log(`Total assets found: ${assets.length}`);
    
    const byType = assets.reduce((acc, asset) => {
      acc[asset.type] = (acc[asset.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    Object.entries(byType).forEach(([type, count]) => {
      console.log(`  ${type}: ${count}`);
    });

    if (assets.length > 0) {
      console.log('\n📋 Discovered Assets:');
      assets.forEach((asset, index) => {
        console.log(`  ${index + 1}. ${asset.name} (${asset.type}) - ${asset.status}`);
      });

      const addToDb = args.includes('--add') || args.includes('-a');
      if (addToDb) {
        await discovery.addAssetsToDatabase(assets);
        console.log('\n✅ Assets have been added to the database');
      } else {
        console.log('\n💡 To add these assets to the database, run with --add flag');
        console.log('Example: node assetDiscovery.js <org-id> --add');
        console.log('\n📝 Note: This is a push-only discovery tool. Assets are not automatically added to the database.');
      }

      await discovery.generateDiscoveryReport(assets);
    } else {
      console.log('\n❌ No assets discovered');
    }

  } catch (error) {
    console.error('❌ Error during asset discovery:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  main();
}

export { AssetDiscovery, DiscoveredAsset };
