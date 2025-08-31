import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function createSampleViolations() {
  try {
    // Get the first organization
    const organization = await prisma.organization.findFirst();
    if (!organization) {
      console.log('No organization found.');
      return;
    }

    // Get a policy
    const policy = await prisma.policy.findFirst({
      where: { organizationId: organization.id }
    });
    if (!policy) {
      console.log('No policies found. Please create policies first.');
      return;
    }

    // Get multiple assets
    const assets = await prisma.asset.findMany({
      where: { organizationId: organization.id },
      take: 3
    });
    if (assets.length === 0) {
      console.log('No assets found. Please create assets first.');
      return;
    }

    console.log(`Creating sample violations for organization: ${organization.name}`);

    // Create or get compliance check
    let complianceCheck = await prisma.complianceCheck.findFirst({
      where: {
        name: 'Policy Violation Check',
        organizationId: organization.id
      }
    });

    if (!complianceCheck) {
      complianceCheck = await prisma.complianceCheck.create({
        data: {
          name: 'Policy Violation Check',
          description: 'Policy violation tracking for ' + policy.title,
          framework: 'CIS',
          category: 'Policy Compliance',
          severity: 'MEDIUM',
          remediation: 'Review and update policies as needed',
          organizationId: organization.id,
        }
      });
    }

    // Create sample violations
    const violations = [
      {
        checkId: complianceCheck.id,
        assetId: assets[0].id,
        status: 'FAIL',
        evidence: 'User installed unauthorized software on company device',
        organizationId: organization.id,
      },
      {
        checkId: complianceCheck.id,
        assetId: assets[1]?.id || assets[0].id,
        status: 'FAIL',
        evidence: 'Password policy violation - weak password detected',
        organizationId: organization.id,
      },
      {
        checkId: complianceCheck.id,
        assetId: assets[2]?.id || assets[0].id,
        status: 'FAIL',
        evidence: 'Remote work policy violation - accessing without VPN',
        organizationId: organization.id,
      }
    ];

    // Create the violations
    for (const violationData of violations) {
      const violation = await prisma.complianceResult.create({
        data: violationData
      });
      console.log(`Created violation: ${violation.evidence}`);
    }

    console.log('Sample violations created successfully!');
  } catch (error) {
    console.error('Error creating sample violations:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createSampleViolations();
