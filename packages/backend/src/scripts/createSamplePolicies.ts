import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function createSamplePolicies() {
  try {
    // Get the first organization (assuming it exists)
    const organization = await prisma.organization.findFirst();
    if (!organization) {
      console.log('No organization found. Please create an organization first.');
      return;
    }

    // Get the first user (assuming it exists)
    const user = await prisma.user.findFirst({
      where: { organizationId: organization.id }
    });
    if (!user) {
      console.log('No user found. Please create a user first.');
      return;
    }

    console.log(`Creating sample policies for organization: ${organization.name}`);

    // Create sample policies
    const policies = [
      {
        title: 'Password Security Policy',
        content: `# Password Security Policy

## Overview
This policy establishes requirements for creating and maintaining secure passwords across all systems and applications.

## Requirements
- Minimum 12 characters
- Must include uppercase, lowercase, numbers, and special characters
- Must be changed every 90 days
- Cannot reuse the last 5 passwords

## Enforcement
- Passwords will be automatically enforced by the system
- Violations will result in account lockout
- Regular audits will be conducted

## Compliance
All employees must acknowledge this policy within 30 days of publication.`,
        category: 'SECURITY',
        tags: ['password', 'security', 'authentication'],
        isPublished: true,
        requiresAcknowledgment: true,
        publishedBy: user.id,
        publishedAt: new Date(),
        organizationId: organization.id,
      },
      {
        title: 'Data Backup and Recovery Policy',
        content: `# Data Backup and Recovery Policy

## Purpose
This policy ensures that all critical business data is properly backed up and can be recovered in case of data loss.

## Backup Requirements
- Daily incremental backups
- Weekly full backups
- Monthly archive backups
- Off-site storage for disaster recovery

## Recovery Procedures
1. Identify the scope of data loss
2. Determine the appropriate backup to restore from
3. Execute recovery procedures
4. Verify data integrity
5. Document the incident

## Testing
- Monthly backup restoration tests
- Quarterly disaster recovery drills
- Annual full system recovery test`,
        category: 'OPERATIONAL',
        tags: ['backup', 'recovery', 'disaster', 'data'],
        isPublished: true,
        requiresAcknowledgment: true,
        publishedBy: user.id,
        publishedAt: new Date(),
        organizationId: organization.id,
      },
      {
        title: 'Remote Work Security Policy',
        content: `# Remote Work Security Policy

## Scope
This policy applies to all employees working remotely or accessing company resources from external locations.

## Security Requirements
- Use VPN for all company network access
- Enable multi-factor authentication
- Use company-approved devices when possible
- Secure home networks with strong passwords
- Lock devices when unattended

## Data Protection
- No sensitive data on personal devices
- Use encrypted storage for any local data
- Regular security updates on all devices
- Report lost or stolen devices immediately

## Compliance
All remote workers must complete security training and acknowledge this policy.`,
        category: 'SECURITY',
        tags: ['remote', 'security', 'vpn', 'mfa'],
        isPublished: false,
        requiresAcknowledgment: false,
        organizationId: organization.id,
      },
      {
        title: 'Software Installation Policy',
        content: `# Software Installation Policy

## Approved Software
Only software approved by IT can be installed on company devices.

## Installation Process
1. Submit software request to IT
2. IT reviews for security and compatibility
3. Approved software is installed by IT
4. User receives training if required

## Prohibited Software
- Unlicensed software
- Peer-to-peer file sharing applications
- Personal productivity tools not approved
- Software from untrusted sources

## Enforcement
- Regular software audits
- Automatic removal of unauthorized software
- Disciplinary action for violations`,
        category: 'OPERATIONAL',
        tags: ['software', 'installation', 'compliance'],
        isPublished: true,
        requiresAcknowledgment: true,
        publishedBy: user.id,
        publishedAt: new Date(),
        organizationId: organization.id,
      }
    ];

    // Create the policies
    for (const policyData of policies) {
      const policy = await prisma.policy.create({
        data: policyData
      });
      console.log(`Created policy: ${policy.title}`);
    }

    console.log('Sample policies created successfully!');
  } catch (error) {
    console.error('Error creating sample policies:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createSamplePolicies();
