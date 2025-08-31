import express from 'express';
import { authenticateToken, requireRole } from '../middleware/auth';
import { auditMiddleware } from '../middleware/audit';
import { IntuneService, IntuneIntegrationConfig } from '../services/intuneService';

const router = express.Router();

// Initialize Intune service with configuration from environment variables
const intuneConfig: IntuneIntegrationConfig = {
  tenantId: process.env.INTUNE_TENANT_ID || '',
  clientId: process.env.INTUNE_CLIENT_ID || '',
  clientSecret: process.env.INTUNE_CLIENT_SECRET || '',
  baseUrl: 'https://graph.microsoft.com/v1.0',
};

const intuneService = new IntuneService(intuneConfig);

// Sync devices from Intune
router.post('/sync', authenticateToken, requireRole(['ORG_ADMIN', 'SITE_ADMIN']), auditMiddleware, async (req, res) => {
  try {
    const user = req.user!;
    
    const result = await intuneService.syncDevicesFromIntune(user.organizationId);
    
    res.json({
      success: true,
      data: result,
      message: `Sync completed: ${result.total} devices processed (${result.created} created, ${result.updated} updated, ${result.errors} errors)`,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'Internal server error',
    });
  }
});

// Get Intune device details for a specific asset
router.get('/device/:assetId', authenticateToken, auditMiddleware, async (req, res) => {
  try {
    const user = req.user!;
    const { assetId } = req.params;

    // Get the asset to find its Intune ID
    const asset = await prisma.asset.findFirst({
      where: { 
        id: assetId, 
        organizationId: user.organizationId 
      },
    });

    if (!asset) {
      return res.status(404).json({
        success: false,
        message: 'Asset not found',
      });
    }

    const intuneId = asset.metadata?.intuneId;
    if (!intuneId) {
      return res.status(404).json({
        success: false,
        message: 'Asset not synced from Intune',
      });
    }

    // Get device compliance and configuration
    const [compliance, configuration] = await Promise.all([
      intuneService.getDeviceCompliance(intuneId),
      intuneService.getDeviceConfiguration(intuneId),
    ]);

    res.json({
      success: true,
      data: {
        asset,
        compliance,
        configuration,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'Internal server error',
    });
  }
});

// Get Intune sync status
router.get('/status', authenticateToken, auditMiddleware, async (req, res) => {
  try {
    const user = req.user!;
    
    // Count assets that came from Intune
    const intuneAssets = await prisma.asset.count({
      where: {
        organizationId: user.organizationId,
        metadata: {
          path: ['intuneId'],
          not: null,
        },
      },
    });

    // Get last sync information (you could store this in a separate table)
    const lastSync = await prisma.auditLog.findFirst({
      where: {
        organizationId: user.organizationId,
        action: 'INTUNE_SYNC',
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      success: true,
      data: {
        intuneAssetsCount: intuneAssets,
        lastSync: lastSync?.createdAt || null,
        configStatus: {
          tenantId: !!intuneConfig.tenantId,
          clientId: !!intuneConfig.clientId,
          clientSecret: !!intuneConfig.clientSecret,
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'Internal server error',
    });
  }
});

export default router;
