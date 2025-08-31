import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import { PrismaClient } from '@prisma/client';
import { createSuccessResponse, createErrorResponse, validateInput } from '@itservices/shared';
import { authenticateToken, optionalAuth } from '../middleware/auth';
import { auditMiddleware } from '../middleware/audit';

const router = Router();
const prisma = new PrismaClient();

// Validation schemas
const loginSchema = {
  email: body('email').isEmail().normalizeEmail(),
  password: body('password').isLength({ min: 1 }),
};

const registerSchema = {
  email: body('email').isEmail().normalizeEmail(),
  password: body('password').isLength({ min: 8 }),
  firstName: body('firstName').isLength({ min: 1, max: 50 }),
  lastName: body('lastName').isLength({ min: 1, max: 50 }),
  organizationName: body('organizationName').isLength({ min: 1, max: 100 }),
  role: body('role').isIn(['admin', 'manager', 'user']),
};

// Helper function to generate JWT token
function generateToken(userId: string, organizationId: string): string {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET not configured');
  }

  return jwt.sign(
    {
      userId,
      organizationId,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRY || '15m',
    }
  );
}

// Helper function to generate refresh token
function generateRefreshToken(userId: string): string {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET not configured');
  }

  return jwt.sign(
    {
      userId,
      type: 'refresh',
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.REFRESH_TOKEN_EXPIRY || '7d',
    }
  );
}

// POST /auth/login
router.post(
  '/login',
  [
    loginSchema.email,
    loginSchema.password,
  ],
  auditMiddleware('LOGIN', 'USER'),
  async (req, res) => {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json(
          createErrorResponse('Validation failed', errors.array()[0].msg)
        );
      }

      const { email, password } = req.body;

      // Find user by email
      const user = await prisma.user.findUnique({
        where: { email },
        include: {
          organization: {
            select: {
              id: true,
              name: true,
              slug: true,
              isActive: true,
            },
          },
        },
      });

      if (!user || !user.isActive) {
        return res.status(401).json(
          createErrorResponse('Invalid credentials', 'Email or password is incorrect')
        );
      }

      // Check if organization is active
      if (!user.organization.isActive) {
        return res.status(403).json(
          createErrorResponse('Organization inactive', 'Your organization account has been deactivated')
        );
      }

      // Verify password
      if (!user.passwordHash) {
        return res.status(401).json(
          createErrorResponse('Invalid credentials', 'Email or password is incorrect')
        );
      }

      const isValidPassword = await bcrypt.compare(password, user.passwordHash);
      if (!isValidPassword) {
        return res.status(401).json(
          createErrorResponse('Invalid credentials', 'Email or password is incorrect')
        );
      }

      // Update last login
      await prisma.user.update({
        where: { id: user.id },
        data: { lastLoginAt: new Date() },
      });

      // Generate tokens
      const accessToken = generateToken(user.id, user.organizationId);
      const refreshToken = generateRefreshToken(user.id);

      // Store refresh token in database
      await prisma.session.create({
        data: {
          userId: user.id,
          token: refreshToken,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
          ipAddress: req.ip || req.connection.remoteAddress || 'unknown',
          userAgent: req.get('User-Agent') || 'unknown',
        },
      });

      // Return user data and tokens
      res.json(
        createSuccessResponse({
          user: {
            id: user.id,
            email: user.email,
            firstName: user.firstName,
            lastName: user.lastName,
            role: user.role,
            organization: {
              id: user.organization.id,
              name: user.organization.name,
              slug: user.organization.slug,
            },
          },
          accessToken,
          refreshToken,
        })
      );
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json(
        createErrorResponse('Login failed', 'Internal server error')
      );
    }
  }
);

// POST /auth/register
router.post(
  '/register',
  [
    registerSchema.email,
    registerSchema.password,
    registerSchema.firstName,
    registerSchema.lastName,
    registerSchema.organizationName,
    registerSchema.role,
  ],
  async (req, res) => {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json(
          createErrorResponse('Validation failed', errors.array()[0].msg)
        );
      }

      const {
        email,
        password,
        firstName,
        lastName,
        organizationName,
        role,
      } = req.body;

      // Check if email already exists
      const existingUser = await prisma.user.findUnique({
        where: { email },
      });

      if (existingUser) {
        return res.status(409).json(
          createErrorResponse('Email already exists', 'A user with this email already exists')
        );
      }

      // Generate organization slug from name
      const organizationSlug = organizationName
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');

      // Check if organization slug already exists
      const existingOrg = await prisma.organization.findUnique({
        where: { slug: organizationSlug },
      });

      if (existingOrg) {
        return res.status(409).json(
          createErrorResponse('Organization name already exists', 'Please choose a different organization name')
        );
      }

      // Hash password
      const saltRounds = 12;
      const passwordHash = await bcrypt.hash(password, saltRounds);

      // Create organization and user in a transaction
      const result = await prisma.$transaction(async (tx) => {
        // Create organization
        const organization = await tx.organization.create({
          data: {
            name: organizationName,
            slug: organizationSlug,
            isActive: true,
          },
        });

        // Create user
        const user = await tx.user.create({
          data: {
            email,
            passwordHash,
            firstName,
            lastName,
            role: role === 'admin' ? 'ORG_ADMIN' : role.toUpperCase(),
            organizationId: organization.id,
            isActive: true,
          },
          include: {
            organization: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
          },
        });

        return { user, organization };
      });

      // Generate tokens
      const accessToken = generateToken(result.user.id, result.user.organizationId);
      const refreshToken = generateRefreshToken(result.user.id);

      // Store refresh token
      await prisma.session.create({
        data: {
          userId: result.user.id,
          token: refreshToken,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          ipAddress: req.ip || req.connection.remoteAddress || 'unknown',
          userAgent: req.get('User-Agent') || 'unknown',
        },
      });

      res.status(201).json(
        createSuccessResponse({
          user: {
            id: result.user.id,
            email: result.user.email,
            firstName: result.user.firstName,
            lastName: result.user.lastName,
            role: result.user.role,
            organization: {
              id: result.user.organization.id,
              name: result.user.organization.name,
              slug: result.user.organization.slug,
            },
          },
          accessToken,
          refreshToken,
        })
      );
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json(
        createErrorResponse('Registration failed', 'Internal server error')
      );
    }
  }
);

// POST /auth/refresh
router.post('/refresh', async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json(
        createErrorResponse('Refresh token required', 'Please provide a refresh token')
      );
    }

    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET not configured');
    }

    // Verify refresh token
    const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET) as any;

    if (decoded.type !== 'refresh') {
      return res.status(401).json(
        createErrorResponse('Invalid token type', 'Token is not a refresh token')
      );
    }

    // Check if session exists and is valid
    const session = await prisma.session.findFirst({
      where: {
        token: refreshToken,
        isActive: true,
        expiresAt: {
          gt: new Date(),
        },
      },
      include: {
        user: {
          include: {
            organization: {
              select: {
                id: true,
                name: true,
                slug: true,
                isActive: true,
              },
            },
          },
        },
      },
    });

    if (!session || !session.user.isActive || !session.user.organization.isActive) {
      return res.status(401).json(
        createErrorResponse('Invalid session', 'Session is invalid or expired')
      );
    }

    // Generate new tokens
    const newAccessToken = generateToken(session.user.id, session.user.organizationId);
    const newRefreshToken = generateRefreshToken(session.user.id);

    // Update session with new refresh token
    await prisma.session.update({
      where: { id: session.id },
      data: {
        token: newRefreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    res.json(
      createSuccessResponse({
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
      })
    );
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json(
        createErrorResponse('Invalid refresh token', 'Token verification failed')
      );
    }

    console.error('Token refresh error:', error);
    res.status(500).json(
      createErrorResponse('Token refresh failed', 'Internal server error')
    );
  }
});

// POST /auth/logout
router.post(
  '/logout',
  authenticateToken,
  auditMiddleware('LOGOUT', 'USER'),
  async (req, res) => {
    try {
      const { refreshToken } = req.body;

      if (refreshToken) {
        // Invalidate refresh token
        await prisma.session.updateMany({
          where: {
            token: refreshToken,
            userId: req.user!.id,
          },
          data: {
            isActive: false,
          },
        });
      }

      res.json(createSuccessResponse({ message: 'Logged out successfully' }));
    } catch (error) {
      console.error('Logout error:', error);
      res.status(500).json(
        createErrorResponse('Logout failed', 'Internal server error')
      );
    }
  }
);

// GET /auth/me
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: {
        organization: {
          select: {
            id: true,
            name: true,
            slug: true,
            isActive: true,
          },
        },
      },
    });

    if (!user || !user.isActive) {
      return res.status(404).json(
        createErrorResponse('User not found', 'User does not exist or is inactive')
      );
    }

    res.json(
      createSuccessResponse({
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          mfaEnabled: user.mfaEnabled,
          organization: {
            id: user.organization.id,
            name: user.organization.name,
            slug: user.organization.slug,
          },
        },
      })
    );
  } catch (error) {
    console.error('Get user profile error:', error);
    res.status(500).json(
      createErrorResponse('Failed to get user profile', 'Internal server error')
    );
  }
});

// POST /auth/change-password
router.post(
  '/change-password',
  authenticateToken,
  [
    body('currentPassword').isLength({ min: 1 }),
    body('newPassword').isLength({ min: 8 }),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json(
          createErrorResponse('Validation failed', errors.array()[0].msg)
        );
      }

      const { currentPassword, newPassword } = req.body;

      // Get user with password hash
      const user = await prisma.user.findUnique({
        where: { id: req.user!.id },
        select: {
          id: true,
          passwordHash: true,
        },
      });

      if (!user || !user.passwordHash) {
        return res.status(404).json(
          createErrorResponse('User not found', 'User does not exist')
        );
      }

      // Verify current password
      const isValidPassword = await bcrypt.compare(currentPassword, user.passwordHash);
      if (!isValidPassword) {
        return res.status(401).json(
          createErrorResponse('Invalid password', 'Current password is incorrect')
        );
      }

      // Hash new password
      const saltRounds = 12;
      const newPasswordHash = await bcrypt.hash(newPassword, saltRounds);

      // Update password
      await prisma.user.update({
        where: { id: user.id },
        data: { passwordHash: newPasswordHash },
      });

      // Invalidate all sessions for this user
      await prisma.session.updateMany({
        where: { userId: user.id },
        data: { isActive: false },
      });

      res.json(
        createSuccessResponse({ message: 'Password changed successfully' })
      );
    } catch (error) {
      console.error('Change password error:', error);
      res.status(500).json(
        createErrorResponse('Failed to change password', 'Internal server error')
      );
    }
  }
);

export default router;
