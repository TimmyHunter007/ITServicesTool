import { Router, Request, Response } from 'express';
import { body, query, param, validationResult } from 'express-validator';
import { AssetService, CreateAssetData, UpdateAssetData, AssetFilters } from '../services/assetService';
import { authenticateToken, requireRole } from '../middleware/auth';
import { auditLog, mapAuditAction } from '../middleware/audit';
import { AssetType, AssetStatus } from '@prisma/client';

const router: Router = Router();

// Validation schemas
const createAssetSchema = [
  body('name').trim().isLength({ min: 1, max: 255 }).withMessage('Name is required and must be less than 255 characters'),
  body('type').isIn(Object.values(AssetType)).withMessage('Invalid asset type'),
  body('status').optional().isIn(Object.values(AssetStatus)).withMessage('Invalid asset status'),
  body('serialNumber').optional().trim().isLength({ max: 255 }).withMessage('Serial number must be less than 255 characters'),
  body('model').optional().trim().isLength({ max: 255 }).withMessage('Model must be less than 255 characters'),
  body('manufacturer').optional().trim().isLength({ max: 255 }).withMessage('Manufacturer must be less than 255 characters'),
  body('location').optional().trim().isLength({ max: 255 }).withMessage('Location must be less than 255 characters'),
  body('assignedTo').optional().notEmpty().withMessage('User ID cannot be empty if provided'),
  body('purchasedAt').optional().isISO8601().withMessage('Invalid purchase date'),
  body('warrantyExpiresAt').optional().isISO8601().withMessage('Invalid warranty expiry date'),
  body('tags').optional().isArray().withMessage('Tags must be an array'),
  body('tags.*').optional().isString().withMessage('Each tag must be a string'),
  body('metadata').optional().isObject().withMessage('Metadata must be an object'),
];

const updateAssetSchema = [
  param('id').notEmpty().withMessage('Asset ID is required'),
  body('name').optional().trim().isLength({ min: 1, max: 255 }).withMessage('Name must be less than 255 characters'),
  body('type').optional().isIn(Object.values(AssetType)).withMessage('Invalid asset type'),
  body('status').optional().isIn(Object.values(AssetStatus)).withMessage('Invalid asset status'),
  body('serialNumber').optional().trim().isLength({ max: 255 }).withMessage('Serial number must be less than 255 characters'),
  body('model').optional().trim().isLength({ max: 255 }).withMessage('Model must be less than 255 characters'),
  body('manufacturer').optional().trim().isLength({ max: 255 }).withMessage('Manufacturer must be less than 255 characters'),
  body('location').optional().trim().isLength({ max: 255 }).withMessage('Location must be less than 255 characters'),
  body('assignedTo').optional().notEmpty().withMessage('User ID cannot be empty if provided'),
  body('purchasedAt').optional().isISO8601().withMessage('Invalid purchase date'),
  body('warrantyExpiresAt').optional().isISO8601().withMessage('Invalid warranty expiry date'),
  body('tags').optional().isArray().withMessage('Tags must be an array'),
  body('tags.*').optional().isString().withMessage('Each tag must be a string'),
  body('metadata').optional().isObject().withMessage('Metadata must be an object'),
];

const getAssetsSchema = [
  query('search').optional().trim().isLength({ max: 255 }).withMessage('Search term must be less than 255 characters'),
  query('type').optional().isIn(Object.values(AssetType)).withMessage('Invalid asset type'),
  query('status').optional().isIn(Object.values(AssetStatus)).withMessage('Invalid asset status'),
  query('location').optional().trim().isLength({ max: 255 }).withMessage('Location must be less than 255 characters'),
  query('assignedTo').optional().notEmpty().withMessage('User ID cannot be empty if provided'),
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('sortBy').optional().isIn(['name', 'type', 'status', 'createdAt', 'updatedAt']).withMessage('Invalid sort field'),
  query('sortOrder').optional().isIn(['asc', 'desc']).withMessage('Sort order must be asc or desc'),
];

// Helper function to handle validation errors
const handleValidationErrors = (req: Request, res: Response): boolean => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array(),
    });
    return false;
  }
  return true;
};

// GET /api/assets - Get all assets with filtering and pagination
router.get('/', 
  authenticateToken,
  getAssetsSchema,
  async (req: Request, res: Response) => {
    try {
      if (!handleValidationErrors(req, res)) {
        return;
      }

      const filters: AssetFilters = {
        search: req.query.search as string,
        type: req.query.type as AssetType,
        status: req.query.status as AssetStatus,
        location: req.query.location as string,
        assignedTo: req.query.assignedTo as string,
        page: req.query.page ? parseInt(req.query.page as string) : 1,
        limit: req.query.limit ? parseInt(req.query.limit as string) : 20,
        sortBy: req.query.sortBy as string,
        sortOrder: req.query.sortOrder as 'asc' | 'desc',
      };

      const organizationId = req.user?.organizationId;
      if (!organizationId) {
        return res.status(400).json({
          success: false,
          message: 'Organization ID is required',
        });
      }

      const result = await AssetService.getAssets(filters, organizationId);

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      console.error('Error getting assets:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get assets',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
);

// GET /api/assets/stats - Get asset statistics
router.get('/stats',
  authenticateToken,
  async (req: Request, res: Response) => {
    try {
      const organizationId = req.user?.organizationId;
      if (!organizationId) {
        return res.status(400).json({
          success: false,
          message: 'Organization ID is required',
        });
      }

      const stats = await AssetService.getAssetStats(organizationId);

      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      console.error('Error getting asset stats:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get asset statistics',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
);

// GET /api/assets/:id - Get asset by ID
router.get('/:id',
  authenticateToken,
  param('id').notEmpty().withMessage('Asset ID is required'),
  async (req: Request, res: Response) => {
    try {
      if (!handleValidationErrors(req, res)) {
        return;
      }

      const { id } = req.params;
      const organizationId = req.user?.organizationId;

      if (!organizationId) {
        return res.status(400).json({
          success: false,
          message: 'Organization ID is required',
        });
      }

      const asset = await AssetService.getAssetById(id, organizationId);

      if (!asset) {
        return res.status(404).json({
          success: false,
          message: 'Asset not found',
        });
      }

      res.json({
        success: true,
        data: asset,
      });
    } catch (error) {
      console.error('Error getting asset:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get asset',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
);

// POST /api/assets - Create new asset
router.post('/',
  authenticateToken,
  requireRole(['ORG_ADMIN', 'SITE_ADMIN']),
  createAssetSchema,
  async (req: Request, res: Response) => {
    try {
      if (!handleValidationErrors(req, res)) {
        return;
      }

      const organizationId = req.user?.organizationId;
      if (!organizationId) {
        return res.status(400).json({
          success: false,
          message: 'Organization ID is required',
        });
      }

      const assetData: CreateAssetData = {
        name: req.body.name,
        type: req.body.type,
        status: req.body.status,
        serialNumber: req.body.serialNumber,
        model: req.body.model,
        manufacturer: req.body.manufacturer,
        location: req.body.location,
        assignedTo: req.body.assignedTo,
        purchasedAt: req.body.purchasedAt ? new Date(req.body.purchasedAt) : undefined,
        warrantyExpiresAt: req.body.warrantyExpiresAt ? new Date(req.body.warrantyExpiresAt) : undefined,
        tags: req.body.tags || [],
        metadata: req.body.metadata || {},
      };

      const asset = await AssetService.createAsset(assetData, organizationId);

      // Audit log
      auditLog(req, {
        action: mapAuditAction('ASSET_CREATED'),
        resourceType: 'ASSET',
        resourceId: asset.id,
        details: { assetName: asset.name, assetType: asset.type },
      });

      res.status(201).json({
        success: true,
        data: asset,
        message: 'Asset created successfully',
      });
    } catch (error) {
      console.error('Error creating asset:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to create asset',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
);

// PUT /api/assets/:id - Update asset
router.put('/:id',
  authenticateToken,
  requireRole(['ORG_ADMIN', 'SITE_ADMIN']),
  updateAssetSchema,
  async (req: Request, res: Response) => {
    try {
      if (!handleValidationErrors(req, res)) {
        return;
      }

      const { id } = req.params;
      const organizationId = req.user?.organizationId;

      if (!organizationId) {
        return res.status(400).json({
          success: false,
          message: 'Organization ID is required',
        });
      }

      const updateData: UpdateAssetData = {
        id,
        name: req.body.name,
        type: req.body.type,
        status: req.body.status,
        serialNumber: req.body.serialNumber,
        model: req.body.model,
        manufacturer: req.body.manufacturer,
        location: req.body.location,
        assignedTo: req.body.assignedTo,
        purchasedAt: req.body.purchasedAt ? new Date(req.body.purchasedAt) : undefined,
        warrantyExpiresAt: req.body.warrantyExpiresAt ? new Date(req.body.warrantyExpiresAt) : undefined,
        tags: req.body.tags,
        metadata: req.body.metadata,
      };

      const asset = await AssetService.updateAsset(updateData, organizationId);

      // Audit log
      auditLog(req, {
        action: mapAuditAction('ASSET_UPDATED'),
        resourceType: 'ASSET',
        resourceId: asset.id,
        details: { assetName: asset.name, assetType: asset.type },
      });

      res.json({
        success: true,
        data: asset,
        message: 'Asset updated successfully',
      });
    } catch (error) {
      console.error('Error updating asset:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to update asset',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
);

// DELETE /api/assets/:id - Delete asset
router.delete('/:id',
  authenticateToken,
  requireRole(['ORG_ADMIN']),
  param('id').notEmpty().withMessage('Asset ID is required'),
  async (req: Request, res: Response) => {
    try {
      if (!handleValidationErrors(req, res)) {
        return;
      }

      const { id } = req.params;
      const organizationId = req.user?.organizationId;

      if (!organizationId) {
        return res.status(400).json({
          success: false,
          message: 'Organization ID is required',
        });
      }

      await AssetService.deleteAsset(id, organizationId);

      // Audit log
      auditLog(req, {
        action: mapAuditAction('ASSET_DELETED'),
        resourceType: 'ASSET',
        resourceId: id,
        details: { assetId: id },
      });

      res.json({
        success: true,
        message: 'Asset deleted successfully',
      });
    } catch (error) {
      console.error('Error deleting asset:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to delete asset',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
);

// POST /api/assets/:id/assign - Assign asset to user
router.post('/:id/assign',
  authenticateToken,
  requireRole(['ORG_ADMIN', 'SITE_ADMIN']),
  [
    param('id').notEmpty().withMessage('Asset ID is required'),
    body('userId').notEmpty().withMessage('User ID is required'),
  ],
  async (req: Request, res: Response) => {
    try {
      if (!handleValidationErrors(req, res)) {
        return;
      }

      const { id } = req.params;
      const { userId } = req.body;
      const organizationId = req.user?.organizationId;

      if (!organizationId) {
        return res.status(400).json({
          success: false,
          message: 'Organization ID is required',
        });
      }

      const asset = await AssetService.assignAsset(id, userId, organizationId);

      // Audit log
      auditLog(req, {
        action: mapAuditAction('ASSET_ASSIGNED'),
        resourceType: 'ASSET',
        resourceId: asset.id,
        details: { assetName: asset.name, assignedTo: userId },
      });

      res.json({
        success: true,
        data: asset,
        message: 'Asset assigned successfully',
      });
    } catch (error) {
      console.error('Error assigning asset:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to assign asset',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
);

// POST /api/assets/:id/unassign - Unassign asset from user
router.post('/:id/unassign',
  authenticateToken,
  requireRole(['ORG_ADMIN', 'SITE_ADMIN']),
  param('id').notEmpty().withMessage('Asset ID is required'),
  async (req: Request, res: Response) => {
    try {
      if (!handleValidationErrors(req, res)) {
        return;
      }

      const { id } = req.params;
      const organizationId = req.user?.organizationId;

      if (!organizationId) {
        return res.status(400).json({
          success: false,
          message: 'Organization ID is required',
        });
      }

      const asset = await AssetService.unassignAsset(id, organizationId);

      // Audit log
      auditLog(req, {
        action: mapAuditAction('ASSET_UNASSIGNED'),
        resourceType: 'ASSET',
        resourceId: asset.id,
        details: { assetName: asset.name },
      });

      res.json({
        success: true,
        data: asset,
        message: 'Asset unassigned successfully',
      });
    } catch (error) {
      console.error('Error unassigning asset:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to unassign asset',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
);

// GET /api/assets/user/:userId - Get assets assigned to a specific user
router.get('/user/:userId',
  authenticateToken,
  param('userId').notEmpty().withMessage('User ID is required'),
  async (req: Request, res: Response) => {
    try {
      if (!handleValidationErrors(req, res)) {
        return;
      }

      const { userId } = req.params;
      const organizationId = req.user?.organizationId;

      if (!organizationId) {
        return res.status(400).json({
          success: false,
          message: 'Organization ID is required',
        });
      }

      const assets = await AssetService.getAssetsByUser(userId, organizationId);

      res.json({
        success: true,
        data: assets,
      });
    } catch (error) {
      console.error('Error getting user assets:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to get user assets',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
);

export default router;
