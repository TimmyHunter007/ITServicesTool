import { PrismaClient, Asset, AssetType, AssetStatus, Prisma } from '@prisma/client';
import { createErrorResponse, createSuccessResponse } from '@itservices/shared';

const prisma = new PrismaClient();

export interface CreateAssetData {
  name: string;
  type: AssetType;
  status?: AssetStatus;
  serialNumber?: string;
  model?: string;
  manufacturer?: string;
  location?: string;
  macAddress?: string;
  assignedTo?: string;
  purchasedAt?: Date;
  warrantyExpiresAt?: Date;
  tags?: string[];
  metadata?: Record<string, any>;
}

export interface UpdateAssetData extends Partial<CreateAssetData> {
  id: string;
}

export interface AssetFilters {
  search?: string;
  type?: AssetType;
  status?: AssetStatus;
  location?: string;
  assignedTo?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface AssetStats {
  total: number;
  byType: Record<AssetType, number>;
  byStatus: Record<AssetStatus, number>;
  byLocation: Record<string, number>;
}

export class AssetService {
  /**
   * Create a new asset
   */
  static async createAsset(data: CreateAssetData, organizationId: string): Promise<Asset> {
    try {
      // Check if asset with same MAC address already exists
      if (data.macAddress) {
        const existingAsset = await prisma.asset.findFirst({
          where: {
            macAddress: data.macAddress,
            organizationId,
          },
        });

        if (existingAsset) {
          throw new Error(`Asset with MAC address ${data.macAddress} already exists in your organization`);
        }
      }

      const asset = await prisma.asset.create({
        data: {
          ...data,
          organizationId,
          tags: data.tags || [],
          metadata: data.metadata || {},
        },
        include: {
          organization: true,
          assignedUser: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      });

      return asset;
    } catch (error) {
      if (error instanceof Error && error.message.includes('Unique constraint failed')) {
        throw new Error(`Asset with MAC address ${data.macAddress} already exists in your organization`);
      }
      throw new Error(`Failed to create asset: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get an asset by ID
   */
  static async getAssetById(id: string, organizationId: string): Promise<Asset | null> {
    try {
      const asset = await prisma.asset.findFirst({
        where: {
          id,
          organizationId,
        },
        include: {
          organization: true,
          assignedUser: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          sourceRelations: {
            include: {
              targetAsset: {
                select: {
                  id: true,
                  name: true,
                  type: true,
                  status: true,
                },
              },
            },
          },
          targetRelations: {
            include: {
              sourceAsset: {
                select: {
                  id: true,
                  name: true,
                  type: true,
                  status: true,
                },
              },
            },
          },
        },
      });

      return asset;
    } catch (error) {
      throw new Error(`Failed to get asset: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get assets with filtering and pagination
   */
  static async getAssets(filters: AssetFilters, organizationId: string) {
    try {
      const { search, type, status, location, assignedTo, page = 1, limit = 20, sortBy, sortOrder } = filters;
      const skip = (page - 1) * limit;

      // Build where clause
      const where: Prisma.AssetWhereInput = {
        organizationId,
      };

      if (search) {
        where.OR = [
          { name: { contains: search, mode: 'insensitive' } },
          { serialNumber: { contains: search, mode: 'insensitive' } },
          { model: { contains: search, mode: 'insensitive' } },
          { manufacturer: { contains: search, mode: 'insensitive' } },
          { location: { contains: search, mode: 'insensitive' } },
        ];
      }

      if (type) where.type = type;
      if (status) where.status = status;
      if (location) where.location = { contains: location, mode: 'insensitive' };
      if (assignedTo) where.assignedTo = assignedTo;

      // Get assets with pagination
      const [assets, total] = await Promise.all([
        prisma.asset.findMany({
          where,
          include: {
            assignedUser: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
          orderBy: sortBy && sortOrder ? { [sortBy]: sortOrder } : { createdAt: 'desc' },
          skip,
          take: limit,
        }),
        prisma.asset.count({ where }),
      ]);

      return {
        assets,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      throw new Error(`Failed to get assets: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Update an asset
   */
  static async updateAsset(data: UpdateAssetData, organizationId: string): Promise<Asset> {
    try {
      const { id, ...updateData } = data;

      const asset = await prisma.asset.update({
        where: {
          id,
          organizationId,
        },
        data: updateData,
        include: {
          organization: true,
          assignedUser: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      });

      return asset;
    } catch (error) {
      throw new Error(`Failed to update asset: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Delete an asset
   */
  static async deleteAsset(id: string, organizationId: string): Promise<void> {
    try {
      await prisma.asset.delete({
        where: {
          id,
          organizationId,
        },
      });
    } catch (error) {
      throw new Error(`Failed to delete asset: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get asset statistics
   */
  static async getAssetStats(organizationId: string): Promise<AssetStats> {
    try {
      const [total, byType, byStatus, byLocation] = await Promise.all([
        prisma.asset.count({ where: { organizationId } }),
        prisma.asset.groupBy({
          by: ['type'],
          where: { organizationId },
          _count: { type: true },
        }),
        prisma.asset.groupBy({
          by: ['status'],
          where: { organizationId },
          _count: { status: true },
        }),
        prisma.asset.groupBy({
          by: ['location'],
          where: { organizationId },
          _count: { location: true },
        }),
      ]);

      // Convert to expected format
      const typeStats: Record<AssetType, number> = {
        SERVER: 0,
        WORKSTATION: 0,
        LAPTOP: 0,
        MOBILE_DEVICE: 0,
        NETWORK_DEVICE: 0,
        STORAGE_DEVICE: 0,
        VIRTUAL_MACHINE: 0,
        CONTAINER: 0,
        APPLICATION: 0,
        DATABASE: 0,
        SERVICE: 0,
      };

      const statusStats: Record<AssetStatus, number> = {
        PROCURED: 0,
        IN_SERVICE: 0,
        MAINTENANCE: 0,
        RETIRED: 0,
        LOST: 0,
        STOLEN: 0,
      };

      byType.forEach((item) => {
        typeStats[item.type] = item._count.type;
      });

      byStatus.forEach((item) => {
        statusStats[item.status] = item._count.status;
      });

      const locationStats: Record<string, number> = {};
      byLocation.forEach((item) => {
        if (item.location) {
          locationStats[item.location] = item._count.location;
        }
      });

      return {
        total,
        byType: typeStats,
        byStatus: statusStats,
        byLocation: locationStats,
      };
    } catch (error) {
      throw new Error(`Failed to get asset stats: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Assign asset to user
   */
  static async assignAsset(assetId: string, userId: string, organizationId: string): Promise<Asset> {
    try {
      const asset = await prisma.asset.update({
        where: {
          id: assetId,
          organizationId,
        },
        data: {
          assignedTo: userId,
          assignedAt: new Date(),
        },
        include: {
          assignedUser: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      });

      return asset;
    } catch (error) {
      throw new Error(`Failed to assign asset: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Unassign asset from user
   */
  static async unassignAsset(assetId: string, organizationId: string): Promise<Asset> {
    try {
      const asset = await prisma.asset.update({
        where: {
          id: assetId,
          organizationId,
        },
        data: {
          assignedTo: null,
          assignedAt: null,
        },
        include: {
          assignedUser: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      });

      return asset;
    } catch (error) {
      throw new Error(`Failed to unassign asset: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get assets assigned to a specific user
   */
  static async getAssetsByUser(userId: string, organizationId: string): Promise<Asset[]> {
    try {
      const assets = await prisma.asset.findMany({
        where: {
          assignedTo: userId,
          organizationId,
        },
        include: {
          assignedUser: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      return assets;
    } catch (error) {
      throw new Error(`Failed to get user assets: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Check if an asset with the given MAC address already exists
   */
  static async checkAssetByMacAddress(macAddress: string, organizationId: string): Promise<Asset | null> {
    try {
      if (!macAddress) {
        return null;
      }

      const asset = await prisma.asset.findFirst({
        where: {
          macAddress: macAddress.toUpperCase(),
          organizationId,
        },
        include: {
          assignedUser: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      });

      return asset;
    } catch (error) {
      throw new Error(`Failed to check asset by MAC address: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get all MAC addresses for the organization to use for duplicate detection
   */
  static async getExistingMacAddresses(organizationId: string): Promise<string[]> {
    try {
      const assets = await prisma.asset.findMany({
        where: {
          organizationId,
          macAddress: {
            not: null,
          },
        },
        select: {
          macAddress: true,
        },
      });

      return assets.map(asset => asset.macAddress!.toUpperCase());
    } catch (error) {
      throw new Error(`Failed to get existing MAC addresses: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}
