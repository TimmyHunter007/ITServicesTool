import { PrismaClient } from '@prisma/client';
import { PolicyService } from '../services/policyService';

const prisma = new PrismaClient();

async function testPolicyAPI() {
  try {
    // Get the first organization
    const organization = await prisma.organization.findFirst();
    if (!organization) {
      console.log('No organization found.');
      return;
    }

    // Get the first user
    const user = await prisma.user.findFirst({
      where: { organizationId: organization.id }
    });
    if (!user) {
      console.log('No user found.');
      return;
    }

    console.log(`Testing API for organization: ${organization.name} (ID: ${organization.id})`);
    console.log(`User: ${user.firstName} ${user.lastName} (ID: ${user.id})`);

    // Test getPolicies
    console.log('\n--- Testing getPolicies ---');
    const policiesResult = await PolicyService.getPolicies({}, organization.id);
    console.log(`Policies found: ${policiesResult.data.length}`);
    console.log(`Total: ${policiesResult.pagination.total}`);
    console.log(`Pages: ${policiesResult.pagination.pages}`);

    // Test getPolicyStats
    console.log('\n--- Testing getPolicyStats ---');
    const stats = await PolicyService.getPolicyStats(organization.id);
    console.log('Stats:', JSON.stringify(stats, null, 2));

    // Test getPolicyViolations
    console.log('\n--- Testing getPolicyViolations ---');
    const violationsResult = await PolicyService.getPolicyViolations(organization.id, 1, 20);
    console.log(`Violations found: ${violationsResult.data.length}`);
    console.log(`Total violations: ${violationsResult.pagination.total}`);

  } catch (error) {
    console.error('Error testing policy API:', error);
  } finally {
    await prisma.$disconnect();
  }
}

testPolicyAPI();
