import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkPolicies() {
  try {
    // Get the first organization
    const organization = await prisma.organization.findFirst();
    if (!organization) {
      console.log('No organization found.');
      return;
    }

    console.log(`Checking policies for organization: ${organization.name} (ID: ${organization.id})`);

    // Count policies
    const policyCount = await prisma.policy.count({
      where: { organizationId: organization.id }
    });

    console.log(`Total policies: ${policyCount}`);

    // Get all policies
    const policies = await prisma.policy.findMany({
      where: { organizationId: organization.id },
      select: {
        id: true,
        title: true,
        category: true,
        isPublished: true,
        createdAt: true,
      }
    });

    console.log('\nPolicies found:');
    policies.forEach(policy => {
      console.log(`- ${policy.title} (${policy.category}, ${policy.isPublished ? 'Published' : 'Draft'})`);
    });

    // Check if there are any users
    const userCount = await prisma.user.count({
      where: { organizationId: organization.id }
    });

    console.log(`\nUsers in organization: ${userCount}`);

  } catch (error) {
    console.error('Error checking policies:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkPolicies();
