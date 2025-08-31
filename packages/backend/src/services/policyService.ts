import { PrismaClient, Policy, PolicyAcknowledgment, ComplianceCheck, ComplianceResult } from '@prisma/client';
import { CreatePolicyData, UpdatePolicyData, PolicyFilters, PolicyStats, PolicyViolationData } from '../types/policy';

const prisma = new PrismaClient();

export class PolicyService {
  /**
   * Get all policies with filters
   */
  static async getPolicies(filters: PolicyFilters, organizationId: string): Promise<{
    data: Policy[];
    pagination: {
      total: number;
      pages: number;
      page: number;
      limit: number;
    };
  }> {
    const { search, category, status, page = 1, limit = 20 } = filters;
    const skip = (page - 1) * limit;

    const where: any = {
      organizationId,
    };

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
        { tags: { hasSome: [search] } },
      ];
    }

    if (category && category !== 'all') {
      where.category = category;
    }

    if (status && status !== 'all') {
      if (status === 'published') {
        where.isPublished = true;
      } else if (status === 'draft') {
        where.isPublished = false;
      }
    }

    const [policies, total] = await Promise.all([
      prisma.policy.findMany({
        where,
        include: {
          publishedByUser: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
          acknowledgments: {
            select: {
              id: true,
              acknowledgedAt: true,
              user: {
                select: {
                  id: true,
                  firstName: true,
                  lastName: true,
                  email: true,
                },
              },
            },
          },
        },
        orderBy: { updatedAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.policy.count({ where }),
    ]);

    return {
      data: policies,
      pagination: {
        total,
        pages: Math.ceil(total / limit),
        page,
        limit,
      },
    };
  }

  /**
   * Get policy by ID
   */
  static async getPolicyById(id: string, organizationId: string): Promise<Policy | null> {
    return prisma.policy.findFirst({
      where: { id, organizationId },
      include: {
        publishedByUser: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        acknowledgments: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
              },
            },
          },
        },
      },
    });
  }

  /**
   * Create a new policy
   */
  static async createPolicy(data: CreatePolicyData, organizationId: string, userId: string): Promise<Policy> {
    try {
      const policy = await prisma.policy.create({
        data: {
          ...data,
          organizationId,
          publishedBy: data.isPublished ? userId : null,
          publishedAt: data.isPublished ? new Date() : null,
          tags: data.tags || [],
        },
        include: {
          publishedByUser: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      });

      return policy;
    } catch (error) {
      throw new Error(`Failed to create policy: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Update a policy
   */
  static async updatePolicy(id: string, data: UpdatePolicyData, organizationId: string, userId: string): Promise<Policy> {
    try {
      const existingPolicy = await prisma.policy.findFirst({
        where: { id, organizationId },
      });

      if (!existingPolicy) {
        throw new Error('Policy not found');
      }

      // If publishing for the first time, set publishedBy and publishedAt
      const publishData: any = {};
      if (data.isPublished && !existingPolicy.isPublished) {
        publishData.publishedBy = userId;
        publishData.publishedAt = new Date();
      } else if (!data.isPublished) {
        publishData.publishedBy = null;
        publishData.publishedAt = null;
      }

      const policy = await prisma.policy.update({
        where: { id },
        data: {
          ...data,
          ...publishData,
          tags: data.tags || existingPolicy.tags,
        },
        include: {
          publishedByUser: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      });

      return policy;
    } catch (error) {
      throw new Error(`Failed to update policy: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Delete a policy
   */
  static async deletePolicy(id: string, organizationId: string): Promise<void> {
    try {
      const policy = await prisma.policy.findFirst({
        where: { id, organizationId },
      });

      if (!policy) {
        throw new Error('Policy not found');
      }

      await prisma.policy.delete({
        where: { id },
      });
    } catch (error) {
      throw new Error(`Failed to delete policy: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get policy statistics
   */
  static async getPolicyStats(organizationId: string): Promise<PolicyStats> {
    const [
      totalPolicies,
      publishedPolicies,
      draftPolicies,
      securityPolicies,
      operationalPolicies,
      totalViolations,
    ] = await Promise.all([
      prisma.policy.count({ where: { organizationId } }),
      prisma.policy.count({ where: { organizationId, isPublished: true } }),
      prisma.policy.count({ where: { organizationId, isPublished: false } }),
      prisma.policy.count({ where: { organizationId, category: 'SECURITY' } }),
      prisma.policy.count({ where: { organizationId, category: 'OPERATIONAL' } }),
      prisma.complianceResult.count({ 
        where: { 
          organizationId,
          status: 'FAIL'
        } 
      }),
    ]);

    return {
      total: totalPolicies,
      published: publishedPolicies,
      draft: draftPolicies,
      byCategory: {
        SECURITY: securityPolicies,
        OPERATIONAL: operationalPolicies,
      },
      violations: totalViolations,
    };
  }

  /**
   * Acknowledge a policy
   */
  static async acknowledgePolicy(
    policyId: string, 
    userId: string, 
    organizationId: string,
    ipAddress: string,
    userAgent: string
  ): Promise<PolicyAcknowledgment> {
    try {
      const policy = await prisma.policy.findFirst({
        where: { id: policyId, organizationId },
      });

      if (!policy) {
        throw new Error('Policy not found');
      }

      if (!policy.isPublished) {
        throw new Error('Cannot acknowledge unpublished policy');
      }

      const acknowledgment = await prisma.policyAcknowledgment.upsert({
        where: {
          policyId_userId: {
            policyId,
            userId,
          },
        },
        update: {
          acknowledgedAt: new Date(),
          ipAddress,
          userAgent,
        },
        create: {
          policyId,
          userId,
          organizationId,
          ipAddress,
          userAgent,
        },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      });

      return acknowledgment;
    } catch (error) {
      throw new Error(`Failed to acknowledge policy: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Create a policy violation
   */
  static async createPolicyViolation(data: PolicyViolationData, organizationId: string): Promise<ComplianceResult> {
    try {
      // First, create a compliance check if it doesn't exist
      let complianceCheck = await prisma.complianceCheck.findFirst({
        where: {
          name: data.policyTitle,
          organizationId,
        },
      });

      if (!complianceCheck) {
        complianceCheck = await prisma.complianceCheck.create({
          data: {
            name: data.policyTitle,
            description: `Policy violation tracking for: ${data.policyTitle}`,
            framework: 'CIS',
            category: 'POLICY_VIOLATION',
            severity: data.severity || 'MEDIUM',
            remediation: data.remediation || 'Review and address policy violation',
            organizationId,
          },
        });
      }

      // Create the violation record
      const violation = await prisma.complianceResult.create({
        data: {
          checkId: complianceCheck.id,
          assetId: data.assetId,
          status: 'FAIL',
          evidence: data.description,
          organizationId,
        },
        include: {
          check: true,
          asset: {
            select: {
              id: true,
              name: true,
              type: true,
              status: true,
            },
          },
        },
      });

      return violation;
    } catch (error) {
      throw new Error(`Failed to create policy violation: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Get policy violations
   */
  static async getPolicyViolations(organizationId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const [violations, total] = await Promise.all([
      prisma.complianceResult.findMany({
        where: {
          organizationId,
          check: {
            category: 'POLICY_VIOLATION',
          },
        },
        include: {
          check: true,
          asset: {
            select: {
              id: true,
              name: true,
              type: true,
              status: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.complianceResult.count({
        where: {
          organizationId,
          check: {
            category: 'POLICY_VIOLATION',
          },
        },
      }),
    ]);

    return {
      data: violations,
      pagination: {
        total,
        pages: Math.ceil(total / limit),
        page,
        limit,
      },
    };
  }
}
