import { Request, Response, NextFunction } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuditAction } from '@prisma/client';

const prisma = new PrismaClient();

export const auditMiddleware = (
  action: AuditAction,
  resourceType: string,
  getResourceId?: (req: Request) => string | undefined
) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    const originalSend = res.send;
    const startTime = Date.now();

    // Override res.send to capture response
    res.send = function (body: any) {
      const endTime = Date.now();
      const duration = endTime - startTime;

      // Log audit entry asynchronously (don't block response)
      logAuditEntry(req, res, action, resourceType, getResourceId, duration, body).catch(console.error);

      return originalSend.call(this, body);
    };

    next();
  };
};

async function logAuditEntry(
  req: Request,
  res: Response,
  action: AuditAction,
  resourceType: string,
  getResourceId: ((req: Request) => string | undefined) | undefined,
  duration: number,
  responseBody: any
) {
  try {
    if (!req.user) {
      return; // Skip audit for unauthenticated requests
    }

    const resourceId = getResourceId ? getResourceId(req) : undefined;
    
    // Parse response body to determine success
    let responseData;
    try {
      responseData = typeof responseBody === 'string' ? JSON.parse(responseBody) : responseBody;
    } catch {
      responseData = { success: false };
    }

    // Only log if the operation was successful or if it's a sensitive action
    const shouldLog = responseData.success || isSensitiveAction(action);

    if (shouldLog) {
      await prisma.auditLog.create({
        data: {
          userId: req.user.id,
          action,
          resourceType,
          resourceId,
          details: {
            method: req.method,
            url: req.originalUrl,
            ipAddress: req.ip || req.connection.remoteAddress || 'unknown',
            userAgent: req.get('User-Agent') || 'unknown',
            duration,
            statusCode: res.statusCode,
            success: responseData.success,
            organizationId: req.user.organizationId,
            timestamp: new Date().toISOString(),
          },
          ipAddress: req.ip || req.connection.remoteAddress || 'unknown',
          userAgent: req.get('User-Agent') || 'unknown',
          organizationId: req.user.organizationId,
        },
      });
    }
  } catch (error) {
    console.error('Failed to log audit entry:', error);
  }
}

function isSensitiveAction(action: AuditAction): boolean {
  const sensitiveActions = [
    'LOGIN',
    'LOGOUT',
    'CREATE',
    'UPDATE',
    'DELETE',
    'EXPORT',
    'IMPORT',
  ];
  return sensitiveActions.includes(action);
}

// Convenience functions for common audit scenarios

export const auditLog = (
  req: Request,
  auditData: {
    action: AuditAction;
    resourceType: string;
    resourceId?: string;
    details?: Record<string, any>;
  }
) => {
  // Log audit entry asynchronously (don't block response)
  logAuditEntry(
    req,
    { statusCode: 200 } as Response, // Mock response for audit logging
    auditData.action,
    auditData.resourceType,
    () => auditData.resourceId,
    0,
    { success: true }
  ).catch(console.error);
};

// Helper function to map custom actions to AuditAction enum
export const mapAuditAction = (customAction: string): AuditAction => {
  const actionMap: Record<string, AuditAction> = {
    'ASSET_CREATED': 'CREATE',
    'ASSET_UPDATED': 'UPDATE',
    'ASSET_DELETED': 'DELETE',
    'ASSET_ASSIGNED': 'UPDATE',
    'ASSET_UNASSIGNED': 'UPDATE',
    'USER_CREATED': 'CREATE',
    'USER_UPDATED': 'UPDATE',
    'USER_DELETED': 'DELETE',
    'LOGIN': 'LOGIN',
    'LOGOUT': 'LOGOUT',
  };
  
  return actionMap[customAction] || 'CREATE';
};
export const auditCreate = (resourceType: string, getResourceId?: (req: Request) => string) => {
  return auditMiddleware('CREATE', resourceType, getResourceId);
};

export const auditRead = (resourceType: string, getResourceId?: (req: Request) => string) => {
  return auditMiddleware('READ', resourceType, getResourceId);
};

export const auditUpdate = (resourceType: string, getResourceId?: (req: Request) => string) => {
  return auditMiddleware('UPDATE', resourceType, getResourceId);
};

export const auditDelete = (resourceType: string, getResourceId?: (req: Request) => string) => {
  return auditMiddleware('DELETE', resourceType, getResourceId);
};

export const auditExport = (resourceType: string) => {
  return auditMiddleware('EXPORT', resourceType);
};

export const auditImport = (resourceType: string) => {
  return auditMiddleware('IMPORT', resourceType);
};
