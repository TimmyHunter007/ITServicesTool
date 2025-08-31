import express from 'express';
import { authenticateToken, requireRole } from '../middleware/auth';
import { auditLog, mapAuditAction } from '../middleware/audit';
import { AssetDiscovery } from '../tools/assetDiscovery';
import { AssetService } from '../services/assetService';
import { PrismaClient } from '@prisma/client';

const router = express.Router();
const prisma = new PrismaClient();

// In-memory storage for discovery results (in production, use Redis or database)
const discoveryResults = new Map<string, { assets: any[], duplicatesRemoved: number }>();

// Get discovery status
router.get('/status', authenticateToken, async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { organization: true }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Check if there are pending discovery results
    const discoveryData = discoveryResults.get(user.organizationId);
    const pendingResults = discoveryData?.assets || [];

    res.json({
      success: true,
      data: {
        organizationId: user.organizationId,
        organizationName: user.organization.name,
        canDiscover: ['SUPER_ADMIN', 'ORG_ADMIN', 'SITE_ADMIN'].includes(user.role),
        lastDiscovery: null, // TODO: Add discovery history
        pendingResults: pendingResults.length
      }
    });
  } catch (error) {
    console.error('Discovery status error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Start asset discovery (push-only - doesn't auto-add to database)
router.post('/start', authenticateToken, requireRole(['SUPER_ADMIN', 'ORG_ADMIN', 'SITE_ADMIN']), async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { organization: true }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    const discovery = new AssetDiscovery(user.organizationId);
    
    // Start discovery in background
    discovery.discoverLocalAssets().then(async (assets) => {
      try {
                 // Get existing MAC addresses to filter out duplicates
         const existingMacAddresses = await AssetService.getExistingMacAddresses(user.organizationId);
         console.log('Existing MAC addresses in database:', existingMacAddresses);
         
         // Filter out assets that already exist in the database (by MAC address)
         const filteredAssets = assets.filter(asset => {
           console.log(`Checking asset ${asset.name}: MAC=${asset.macAddress}, Type=${asset.type}`);
           if (!asset.macAddress) {
             console.log(`  -> Keeping ${asset.name} (no MAC address)`);
             return true; // Keep assets without MAC addresses (they can't be duplicates)
           }
           const isDuplicate = existingMacAddresses.includes(asset.macAddress.toUpperCase());
           console.log(`  -> ${isDuplicate ? 'Filtering out' : 'Keeping'} ${asset.name} (MAC: ${asset.macAddress})`);
           return !isDuplicate;
         });
        
        // Store discovery results in memory (not in database)
        discoveryResults.set(user.organizationId, {
          assets: filteredAssets,
          duplicatesRemoved: assets.length - filteredAssets.length
        });
        
        // Audit log
        auditLog(req, {
          action: mapAuditAction('ASSET_DISCOVERED'),
          resourceType: 'ASSET_DISCOVERY',
          details: {
            totalDiscovered: assets.length,
            totalFiltered: filteredAssets.length,
            duplicatesRemoved: assets.length - filteredAssets.length,
            byType: filteredAssets.reduce((acc, asset) => {
              acc[asset.type] = (acc[asset.type] || 0) + 1;
              return acc;
            }, {} as Record<string, number>),
            organizationId: user.organizationId,
            discoveredBy: userId,
            action: 'discovery_completed'
          }
        });

        console.log(`Asset discovery completed for organization ${user.organization.name}: ${assets.length} assets found, ${filteredAssets.length} new assets (${assets.length - filteredAssets.length} duplicates filtered out)`);
      } catch (error) {
        console.error('Error storing discovery results:', error);
      }
    }).catch((error) => {
      console.error('Asset discovery failed:', error);
    });

    res.json({
      success: true,
      message: 'Asset discovery started in background. Results will be available for review when complete.',
      data: {
        organizationId: user.organizationId,
        organizationName: user.organization.name
      }
    });

  } catch (error) {
    console.error('Discovery start error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Get discovery results (pending review)
router.get('/results', authenticateToken, requireRole(['SUPER_ADMIN', 'ORG_ADMIN', 'SITE_ADMIN']), async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { organization: true }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get pending discovery results
    const discoveryData = discoveryResults.get(user.organizationId);
    const pendingAssets = discoveryData?.assets || [];
    const duplicatesRemoved = discoveryData?.duplicatesRemoved || 0;

    // Get recently added assets (last 24 hours) for comparison
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    const recentAssets = await prisma.asset.findMany({
      where: {
        organizationId: user.organizationId,
        createdAt: {
          gte: yesterday
        },
        tags: {
          has: 'discovered'
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      take: 50
    });

    const stats = await prisma.asset.groupBy({
      by: ['type'],
      where: {
        organizationId: user.organizationId,
        tags: {
          has: 'discovered'
        }
      },
      _count: {
        type: true
      }
    });

    res.json({
      success: true,
      data: {
        pendingAssets,
        recentAssets,
        stats: stats.reduce((acc, stat) => {
          acc[stat.type] = stat._count.type;
          return acc;
        }, {} as Record<string, number>),
        totalDiscovered: pendingAssets.length,
        totalAdded: recentAssets.length,
        duplicatesRemoved: duplicatesRemoved
      }
    });

  } catch (error) {
    console.error('Discovery results error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Add selected assets to database
router.post('/add-assets', authenticateToken, requireRole(['SUPER_ADMIN', 'ORG_ADMIN', 'SITE_ADMIN']), async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const { assetIds } = req.body; // Array of asset IDs to add

    if (!Array.isArray(assetIds)) {
      return res.status(400).json({
        success: false,
        message: 'assetIds must be an array'
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { organization: true }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get pending discovery results
    const discoveryData = discoveryResults.get(user.organizationId);
    const pendingAssets = discoveryData?.assets || [];
    const assetsToAdd = pendingAssets.filter((asset, index) => assetIds.includes(index));

    if (assetsToAdd.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid assets selected'
      });
    }

    // Add assets to database using AssetService to ensure MAC addresses are saved
    const addedAssets = [];
    const failedAssets = [];
    
    for (const asset of assetsToAdd) {
      try {
        const createdAsset = await AssetService.createAsset({
          name: asset.name,
          type: asset.type,
          status: asset.status,
          serialNumber: asset.serialNumber,
          model: asset.model,
          manufacturer: asset.manufacturer,
          location: asset.location,
          macAddress: asset.macAddress,
          tags: [...(asset.tags || []), 'discovered'],
          metadata: {
            ...asset.metadata,
            discoveredAt: new Date().toISOString(),
            discoveryMethod: 'network_scan'
          }
        }, user.organizationId);
        
        addedAssets.push(createdAsset);
      } catch (error) {
        console.error(`Failed to add asset ${asset.name} - ${asset.macAddress}:`, error);
        failedAssets.push({
          name: asset.name,
          macAddress: asset.macAddress,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }

    // Remove added assets from pending results
    const remainingAssets = pendingAssets.filter((asset, index) => !assetIds.includes(index));
    discoveryResults.set(user.organizationId, {
      assets: remainingAssets,
      duplicatesRemoved: discoveryData?.duplicatesRemoved || 0
    });

    // Audit log
    auditLog(req, {
      action: mapAuditAction('ASSET_ADDED'),
      resourceType: 'ASSET',
      details: {
        totalAdded: assetsToAdd.length,
        byType: assetsToAdd.reduce((acc, asset) => {
          acc[asset.type] = (acc[asset.type] || 0) + 1;
          return acc;
        }, {} as Record<string, number>),
        organizationId: user.organizationId,
        addedBy: userId,
        action: 'manual_add'
      }
    });

    res.json({
      success: true,
      message: `Successfully added ${addedAssets.length} assets to inventory${failedAssets.length > 0 ? `, ${failedAssets.length} failed due to duplicates` : ''}`,
      data: {
        addedCount: addedAssets.length,
        totalRequested: assetsToAdd.length,
        failedCount: failedAssets.length,
        failedAssets: failedAssets,
        remainingPending: remainingAssets.length
      }
    });

  } catch (error) {
    console.error('Add assets error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

// Clear pending discovery results
router.delete('/clear-results', authenticateToken, requireRole(['SUPER_ADMIN', 'ORG_ADMIN', 'SITE_ADMIN']), async (req, res) => {
  try {
    const userId = (req as any).user.id;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { organization: true }
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Clear pending results
    discoveryResults.delete(user.organizationId);

    res.json({
      success: true,
      message: 'Discovery results cleared'
    });

  } catch (error) {
    console.error('Clear results error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

export default router;
