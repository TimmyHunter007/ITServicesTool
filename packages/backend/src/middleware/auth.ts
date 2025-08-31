import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { createErrorResponse } from '@itservices/shared';

const prisma = new PrismaClient();

// Extend Express Request interface
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role: string;
        organizationId: string;
      };
    }
  }
}

export const authenticateToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json(
        createErrorResponse('No token provided', 'Authentication required')
      );
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    if (!process.env.JWT_SECRET) {
      throw new Error('JWT_SECRET not configured');
    }

    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET) as any;
    
    // Get user from database
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        role: true,
        organizationId: true,
        isActive: true,
      },
    });

    if (!user || !user.isActive) {
      return res.status(401).json(
        createErrorResponse('Invalid or inactive user', 'Authentication failed')
      );
    }

    // Add user to request object
    req.user = {
      id: user.id,
      email: user.email,
      role: user.role,
      organizationId: user.organizationId,
    };

    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      return res.status(401).json(
        createErrorResponse('Invalid token', 'Token verification failed')
      );
    }
    
    if (error instanceof jwt.TokenExpiredError) {
      return res.status(401).json(
        createErrorResponse('Token expired', 'Please login again')
      );
    }

    console.error('Auth middleware error:', error);
    return res.status(500).json(
      createErrorResponse('Authentication error', 'Internal server error')
    );
  }
};

// Role-based access control middleware
export const requireRole = (allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json(
        createErrorResponse('Authentication required', 'User not authenticated')
      );
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json(
        createErrorResponse('Insufficient permissions', 'Access denied')
      );
    }

    next();
  };
};

// Organization access control middleware
export const requireOrganizationAccess = (organizationIdParam: string = 'organizationId') => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json(
        createErrorResponse('Authentication required', 'User not authenticated')
      );
    }

    const requestedOrgId = req.params[organizationIdParam] || req.body.organizationId;
    
    if (requestedOrgId && requestedOrgId !== req.user.organizationId) {
      // Only super admins can access other organizations
      if (req.user.role !== 'SUPER_ADMIN') {
        return res.status(403).json(
          createErrorResponse('Organization access denied', 'Cannot access other organizations')
        );
      }
    }

    next();
  };
};

// Optional authentication middleware (for public routes that can work with or without auth)
export const optionalAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(); // Continue without user context
    }

    const token = authHeader.substring(7);
    
    if (!process.env.JWT_SECRET) {
      return next(); // Continue without user context
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET) as any;
    
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        role: true,
        organizationId: true,
        isActive: true,
      },
    });

    if (user && user.isActive) {
      req.user = {
        id: user.id,
        email: user.email,
        role: user.role,
        organizationId: user.organizationId,
      };
    }

    next();
  } catch (error) {
    // Continue without user context on any error
    next();
  }
};
