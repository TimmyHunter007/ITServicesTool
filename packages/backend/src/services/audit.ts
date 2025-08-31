import { PrismaClient, AuditAction } from '@prisma/client';

export class AuditService {
  constructor(private prisma: PrismaClient) {}

  async logActivity(
    userId: string | null,
    action: AuditAction,
    resourceType: string,
    resourceId: string | null,
    details: Record<string, any>,
    ipAddress: string,
    userAgent: string,
    organizationId: string
  ) {
    try {
      await this.prisma.auditLog.create({
        data: {
          userId,
          action,
          resourceType,
          resourceId,
          details,
          ipAddress,
          userAgent,
          organizationId,
        },
      });
    } catch (error) {
      console.error('Failed to log audit activity:', error);
    }
  }

  async logLogin(userId: string, ipAddress: string, userAgent: string, organizationId: string) {
    await this.logActivity(
      userId,
      'LOGIN',
      'USER',
      userId,
      { success: true },
      ipAddress,
      userAgent,
      organizationId
    );
  }

  async logLogout(userId: string, ipAddress: string, userAgent: string, organizationId: string) {
    await this.logActivity(
      userId,
      'LOGOUT',
      'USER',
      userId,
      { success: true },
      ipAddress,
      userAgent,
      organizationId
    );
  }

  async logCreate(
    userId: string,
    resourceType: string,
    resourceId: string,
    details: Record<string, any>,
    ipAddress: string,
    userAgent: string,
    organizationId: string
  ) {
    await this.logActivity(
      userId,
      'CREATE',
      resourceType,
      resourceId,
      details,
      ipAddress,
      userAgent,
      organizationId
    );
  }

  async logRead(
    userId: string,
    resourceType: string,
    resourceId: string | null,
    details: Record<string, any>,
    ipAddress: string,
    userAgent: string,
    organizationId: string
  ) {
    await this.logActivity(
      userId,
      'READ',
      resourceType,
      resourceId,
      details,
      ipAddress,
      userAgent,
      organizationId
    );
  }

  async logUpdate(
    userId: string,
    resourceType: string,
    resourceId: string,
    details: Record<string, any>,
    ipAddress: string,
    userAgent: string,
    organizationId: string
  ) {
    await this.logActivity(
      userId,
      'UPDATE',
      resourceType,
      resourceId,
      details,
      ipAddress,
      userAgent,
      organizationId
    );
  }

  async logDelete(
    userId: string,
    resourceType: string,
    resourceId: string,
    details: Record<string, any>,
    ipAddress: string,
    userAgent: string,
    organizationId: string
  ) {
    await this.logActivity(
      userId,
      'DELETE',
      resourceType,
      resourceId,
      details,
      ipAddress,
      userAgent,
      organizationId
    );
  }

  async logExport(
    userId: string,
    resourceType: string,
    details: Record<string, any>,
    ipAddress: string,
    userAgent: string,
    organizationId: string
  ) {
    await this.logActivity(
      userId,
      'EXPORT',
      resourceType,
      null,
      details,
      ipAddress,
      userAgent,
      organizationId
    );
  }

  async logImport(
    userId: string,
    resourceType: string,
    details: Record<string, any>,
    ipAddress: string,
    userAgent: string,
    organizationId: string
  ) {
    await this.logActivity(
      userId,
      'IMPORT',
      resourceType,
      null,
      details,
      ipAddress,
      userAgent,
      organizationId
    );
  }

  // Get audit logs with filtering and pagination
  async getAuditLogs(
    organizationId: string,
    filters: {
      userId?: string;
      action?: AuditAction;
      resourceType?: string;
      resourceId?: string;
      startDate?: Date;
      endDate?: Date;
    },
    pagination: {
      page: number;
      limit: number;
    }
  ) {
    const { page, limit } = pagination;
    const skip = (page - 1) * limit;

    const where: any = {
      organizationId,
    };

    if (filters.userId) {
      where.userId = filters.userId;
    }

    if (filters.action) {
      where.action = filters.action;
    }

    if (filters.resourceType) {
      where.resourceType = filters.resourceType;
    }

    if (filters.resourceId) {
      where.resourceId = filters.resourceId;
    }

    if (filters.startDate || filters.endDate) {
      where.timestamp = {};
      if (filters.startDate) {
        where.timestamp.gte = filters.startDate;
      }
      if (filters.endDate) {
        where.timestamp.lte = filters.endDate;
      }
    }

    const [logs, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          },
        },
        orderBy: {
          timestamp: 'desc',
        },
        skip,
        take: limit,
      }),
      this.prisma.auditLog.count({ where }),
    ]);

    return {
      logs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // Get audit summary for dashboard
  async getAuditSummary(organizationId: string, days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const summary = await this.prisma.auditLog.groupBy({
      by: ['action'],
      where: {
        organizationId,
        timestamp: {
          gte: startDate,
        },
      },
      _count: {
        action: true,
      },
    });

    const totalActions = summary.reduce((sum, item) => sum + item._count.action, 0);

    return {
      totalActions,
      actions: summary.map(item => ({
        action: item.action,
        count: item._count.action,
        percentage: totalActions > 0 ? (item._count.action / totalActions) * 100 : 0,
      })),
      period: {
        startDate,
        endDate: new Date(),
        days,
      },
    };
  }

  // Get user activity summary
  async getUserActivitySummary(organizationId: string, userId: string, days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const activities = await this.prisma.auditLog.findMany({
      where: {
        organizationId,
        userId,
        timestamp: {
          gte: startDate,
        },
      },
      orderBy: {
        timestamp: 'desc',
      },
      take: 100,
    });

    const actionCounts = activities.reduce((acc, activity) => {
      acc[activity.action] = (acc[activity.action] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      totalActivities: activities.length,
      actionCounts,
      recentActivities: activities.slice(0, 10),
      period: {
        startDate,
        endDate: new Date(),
        days,
      },
    };
  }

  // Clean old audit logs (for data retention)
  async cleanOldAuditLogs(organizationId: string, daysToKeep: number = 365) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

    const result = await this.prisma.auditLog.deleteMany({
      where: {
        organizationId,
        timestamp: {
          lt: cutoffDate,
        },
      },
    });

    return result.count;
  }
}
