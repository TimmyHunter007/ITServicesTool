import express from 'express';
import { authenticateToken, requireRole } from '../middleware/auth';
import { auditMiddleware } from '../middleware/audit';
import { PolicyService } from '../services/policyService';
import { CreatePolicyData, UpdatePolicyData, PolicyFilters, PolicyViolationData } from '../types/policy';

const router = express.Router();

// Get all policies
router.get('/', authenticateToken, auditMiddleware, async (req, res) => {
  try {
    const user = req.user!;
    const filters: PolicyFilters = {
      search: req.query.search as string,
      category: req.query.category as string,
      status: req.query.status as string,
      page: parseInt(req.query.page as string) || 1,
      limit: parseInt(req.query.limit as string) || 20,
    };

    const result = await PolicyService.getPolicies(filters, user.organizationId);
    
    res.json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'Internal server error',
    });
  }
});

// Get policy by ID
router.get('/:id', authenticateToken, auditMiddleware, async (req, res) => {
  try {
    const user = req.user!;
    const { id } = req.params;

    const policy = await PolicyService.getPolicyById(id, user.organizationId);
    
    if (!policy) {
      return res.status(404).json({
        success: false,
        message: 'Policy not found',
      });
    }

    res.json({
      success: true,
      data: policy,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'Internal server error',
    });
  }
});

// Create policy
router.post('/', authenticateToken, requireRole(['ORG_ADMIN', 'SITE_ADMIN']), auditMiddleware, async (req, res) => {
  try {
    const user = req.user!;
    const data: CreatePolicyData = req.body;

    // Validate required fields
    if (!data.title || !data.content || !data.category) {
      return res.status(400).json({
        success: false,
        message: 'Title, content, and category are required',
      });
    }

    const policy = await PolicyService.createPolicy(data, user.organizationId, user.id);
    
    res.status(201).json({
      success: true,
      data: policy,
      message: 'Policy created successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'Internal server error',
    });
  }
});

// Update policy
router.put('/:id', authenticateToken, requireRole(['ORG_ADMIN', 'SITE_ADMIN']), auditMiddleware, async (req, res) => {
  try {
    const user = req.user!;
    const { id } = req.params;
    const data: UpdatePolicyData = req.body;

    const policy = await PolicyService.updatePolicy(id, data, user.organizationId, user.id);
    
    res.json({
      success: true,
      data: policy,
      message: 'Policy updated successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'Internal server error',
    });
  }
});

// Delete policy
router.delete('/:id', authenticateToken, requireRole(['ORG_ADMIN']), auditMiddleware, async (req, res) => {
  try {
    const user = req.user!;
    const { id } = req.params;

    await PolicyService.deletePolicy(id, user.organizationId);
    
    res.json({
      success: true,
      message: 'Policy deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'Internal server error',
    });
  }
});

// Get policy statistics
router.get('/stats/overview', authenticateToken, auditMiddleware, async (req, res) => {
  try {
    const user = req.user!;
    const stats = await PolicyService.getPolicyStats(user.organizationId);
    
    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'Internal server error',
    });
  }
});

// Acknowledge policy
router.post('/:id/acknowledge', authenticateToken, auditMiddleware, async (req, res) => {
  try {
    const user = req.user!;
    const { id } = req.params;
    const ipAddress = req.ip || req.connection.remoteAddress || '';
    const userAgent = req.get('User-Agent') || '';

    const acknowledgment = await PolicyService.acknowledgePolicy(
      id,
      user.id,
      user.organizationId,
      ipAddress,
      userAgent
    );
    
    res.json({
      success: true,
      data: acknowledgment,
      message: 'Policy acknowledged successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'Internal server error',
    });
  }
});

// Create policy violation
router.post('/violations', authenticateToken, requireRole(['ORG_ADMIN', 'SITE_ADMIN', 'AUDITOR']), auditMiddleware, async (req, res) => {
  try {
    const user = req.user!;
    const data: PolicyViolationData = req.body;

    // Validate required fields
    if (!data.policyTitle || !data.description || !data.assetId) {
      return res.status(400).json({
        success: false,
        message: 'Policy title, description, and asset ID are required',
      });
    }

    const violation = await PolicyService.createPolicyViolation(data, user.organizationId);
    
    res.status(201).json({
      success: true,
      data: violation,
      message: 'Policy violation recorded successfully',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'Internal server error',
    });
  }
});

// Get policy violations
router.get('/violations/list', authenticateToken, auditMiddleware, async (req, res) => {
  try {
    const user = req.user!;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    const result = await PolicyService.getPolicyViolations(user.organizationId, page, limit);
    
    res.json({
      success: true,
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'Internal server error',
    });
  }
});

export default router;
