import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("?? Seeding database...");

  // Clean existing tables
  await prisma.activity.deleteMany();
  await prisma.syncRecord.deleteMany();
  await prisma.workItem.deleteMany();
  await prisma.application.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.user.deleteMany();
  await prisma.team.deleteMany();

  const passwordHash = await bcrypt.hash("Password123!", 10);

  // 1. Create Teams
  const teamAlpha = await prisma.team.create({
    data: {
      name: "Operations Alpha",
      description: "Handles initial processing, documentation verification, and standard applications.",
    },
  });

  const teamBeta = await prisma.team.create({
    data: {
      name: "Underwriting Beta",
      description: "Handles risk assessments, complex enterprise onboarding, and compliance reviews.",
    },
  });

  // 2. Create Users
  const admin = await prisma.user.create({
    data: {
      name: "Soppari Ramesh",
      email: "admin@example.com",
      passwordHash,
      role: "ADMIN",
    },
  });

  const manager1 = await prisma.user.create({
    data: {
      name: "Ganesh",
      email: "manager1@example.com",
      passwordHash,
      role: "MANAGER",
      teamId: teamAlpha.id,
    },
  });

  const manager2 = await prisma.user.create({
    data: {
      name: "Prasad",
      email: "manager2@example.com",
      passwordHash,
      role: "MANAGER",
      teamId: teamBeta.id,
    },
  });

  const exec1 = await prisma.user.create({
    data: {
      name: "Niranjan",
      email: "executive1@example.com",
      passwordHash,
      role: "EXECUTIVE",
      teamId: teamAlpha.id,
    },
  });

  const exec2 = await prisma.user.create({
    data: {
      name: "Raghuram",
      email: "raghuram@example.com",
      passwordHash,
      role: "EXECUTIVE",
      teamId: teamAlpha.id,
    },
  });

  const exec3 = await prisma.user.create({
    data: {
      name: "laxman Reddy",
      email: "laxman@gmail.com",
      passwordHash,
      role: "EXECUTIVE",
      teamId: teamBeta.id,
    },
  });

  // 3. Create Customers
  const customer1 = await prisma.customer.create({
    data: {
      firstName: "Ramesh",
      lastName: "Soppari",
      email: "ramesh.soppari@example.com",
      phone: "+91 98498 19020",
      address: "Plot 42, Hitech City, Hyderabad, Telangana 500081",
      company: "Tech Mahindra Global",
    },
  });

  const customer2 = await prisma.customer.create({
    data: {
      firstName: "Suresh",
      lastName: "kumar",
      email: "Suresh.jenkins@innovate.co",
      phone: "+1 (555) 234-5678",
      address: "742 Evergreen Terrace, Springfield, OR 97477",
      company: "Innovate AI Labs",
    },
  });

  const customer3 = await prisma.customer.create({
    data: {
      firstName: "Rajesh",
      lastName: "Kumar",
      email: "rajesh.kumar@apexfin.com",
      phone: "+91 98765 43210",
      address: "1204 Jubilee Hills, Road No 36, Hyderabad 500033",
      company: "Apex Financial",
    },
  });

  const customer4 = await prisma.customer.create({
    data: {
      firstName: "mahesh",
      lastName: "kumar",
      email: "mahesh.kumar@cloudworks.io",
      phone: "+1 (555) 876-5432",
      address: "450 Mission St, Suite 800, San Francisco, CA 94105",
      company: "Cloudworks Inc.",
    },
  });

  const customer5 = await prisma.customer.create({
    data: {
      firstName: "David",
      lastName: "Raj",
      email: "david.Raj@globex.org",
      phone: "+44 20 7946 0912",
      address: "221B Baker Street, London NW1 6XE, UK",
      company: "Globex International",
    },
  });

  // 4. Create Applications with Work Items & Activities

  // APP-2026-0001: NEW
  const app1 = await prisma.application.create({
    data: {
      id: "APP-2026-0001",
      customerId: customer1.id,
      title: "Global Talent Visa Processing",
      type: "VISA_PROCESSING",
      description: "Fast-track permanent residency and tech talent endorsement application.",
      status: "NEW",
      priority: "HIGH",
      assignedUserId: exec1.id,
      teamId: teamAlpha.id,
      version: 1,
      workItems: {
        create: [
          {
            title: "Review Passport & Identity Proof",
            description: "Validate biometric page validity and high-res scan.",
            assignedUserId: exec1.id,
            status: "TODO",
            priority: "HIGH",
          },
          {
            title: "Check Qualification Certificates",
            description: "Verify university degrees and ECA credential assessment.",
            assignedUserId: exec1.id,
            status: "TODO",
            priority: "MEDIUM",
          },
        ],
      },
      activities: {
        create: [
          {
            userId: admin.id,
            action: "APPLICATION_CREATED",
            notes: "Application created with initial status NEW.",
          },
          {
            userId: manager1.id,
            action: "APPLICATION_ASSIGNED",
            fieldChanged: "assignedUser",
            oldValue: "Unassigned",
            newValue: exec1.name,
            notes: `Assigned to ${exec1.name} (Alpha Team).`,
          },
        ],
      },
    },
  });

  // APP-2026-0002: WAITING_FOR_INFORMATION
  const app2 = await prisma.application.create({
    data: {
      id: "APP-2026-0002",
      customerId: customer2.id,
      title: "Series A Commercial Venture Loan",
      type: "LOAN_APPLICATION",
      description: "$500k working capital facility for equipment expansion and payroll support.",
      status: "WAITING_FOR_INFORMATION",
      priority: "URGENT",
      assignedUserId: exec3.id,
      teamId: teamBeta.id,
      version: 2,
      workItems: {
        create: [
          {
            title: "Request Q3 Audited Balance Sheet",
            description: "Awaiting customer upload of CPA-certified financial statements.",
            assignedUserId: exec3.id,
            status: "IN_PROGRESS",
            priority: "URGENT",
          },
          {
            title: "Calculate Debt Service Coverage Ratio (DSCR)",
            description: "Financial modeling based on projected annual revenues.",
            assignedUserId: exec3.id,
            status: "TODO",
            priority: "HIGH",
          },
        ],
      },
      activities: {
        create: [
          {
            userId: admin.id,
            action: "APPLICATION_CREATED",
            notes: "Application created.",
          },
          {
            userId: manager2.id,
            action: "STATUS_CHANGED",
            fieldChanged: "status",
            oldValue: "NEW",
            newValue: "WAITING_FOR_INFORMATION",
            notes: "Client requested to upload missing tax returns.",
          },
        ],
      },
    },
  });

  // APP-2026-0003: IN_PROGRESS
  const app3 = await prisma.application.create({
    data: {
      id: "APP-2026-0003",
      customerId: customer3.id,
      title: "High Net-Worth Investor KYC Verification",
      type: "KYC_VERIFICATION",
      description: "Anti-money laundering and source of funds verification for $2M institutional account.",
      status: "IN_PROGRESS",
      priority: "HIGH",
      assignedUserId: exec1.id,
      teamId: teamAlpha.id,
      version: 3,
      workItems: {
        create: [
          {
            title: "Sanctions & PEP Database Screening",
            description: "Screen against World-Check and OFAC list.",
            assignedUserId: exec1.id,
            status: "COMPLETED",
            priority: "HIGH",
            completedAt: new Date(),
          },
          {
            title: "Validate Source of Wealth Affidavits",
            description: "Cross-reference bank statements with business sale agreement.",
            assignedUserId: exec1.id,
            status: "IN_PROGRESS",
            priority: "HIGH",
          },
        ],
      },
      activities: {
        create: [
          {
            userId: admin.id,
            action: "APPLICATION_CREATED",
            notes: "Application initialized.",
          },
          {
            userId: exec1.id,
            action: "STATUS_CHANGED",
            fieldChanged: "status",
            oldValue: "NEW",
            newValue: "IN_PROGRESS",
            notes: "Started KYC review process.",
          },
          {
            userId: exec1.id,
            action: "WORK_ITEM_COMPLETED",
            fieldChanged: "workItem.status",
            oldValue: "IN_PROGRESS",
            newValue: "COMPLETED",
            notes: 'Work item "Sanctions & PEP Database Screening" marked as completed.',
          },
        ],
      },
    },
  });

  // APP-2026-0004: UNDER_REVIEW
  const app4 = await prisma.application.create({
    data: {
      id: "APP-2026-0004",
      customerId: customer4.id,
      title: "Enterprise Multi-Entity Merchant Onboarding",
      type: "ENTERPRISE_ONBOARDING",
      description: "Payment gateway onboarding for multi-currency processing across EU & US entities.",
      status: "UNDER_REVIEW",
      priority: "MEDIUM",
      assignedUserId: exec2.id,
      teamId: teamAlpha.id,
      version: 4,
      workItems: {
        create: [
          {
            title: "Merchant Risk Assessment",
            description: "Evaluate chargeback risk and transaction velocity limits.",
            assignedUserId: exec2.id,
            status: "COMPLETED",
            priority: "MEDIUM",
            completedAt: new Date(),
          },
          {
            title: "Final Compliance Sign-Off",
            description: "Manager review required prior to completing application.",
            assignedUserId: manager1.id,
            status: "IN_PROGRESS",
            priority: "HIGH",
          },
        ],
      },
      activities: {
        create: [
          {
            userId: admin.id,
            action: "APPLICATION_CREATED",
            notes: "Application created.",
          },
          {
            userId: exec2.id,
            action: "STATUS_CHANGED",
            fieldChanged: "status",
            oldValue: "IN_PROGRESS",
            newValue: "UNDER_REVIEW",
            notes: "Submitted for final managerial review and approval.",
          },
        ],
      },
    },
  });

  // APP-2026-0005: COMPLETED (Synced successfully)
  const app5 = await prisma.application.create({
    data: {
      id: "APP-2026-0005",
      customerId: customer5.id,
      title: "UK Skilled Worker Visa Sponsorship",
      type: "VISA_PROCESSING",
      description: "Tier 2 CoS sponsorship Certificate processing and priority embassy filing.",
      status: "COMPLETED",
      priority: "MEDIUM",
      assignedUserId: exec1.id,
      teamId: teamAlpha.id,
      version: 5,
      completedAt: new Date(),
      workItems: {
        create: [
          {
            title: "Issue Certificate of Sponsorship",
            description: "Generate CoS reference on UKVI portal.",
            assignedUserId: exec1.id,
            status: "COMPLETED",
            priority: "HIGH",
            completedAt: new Date(),
          },
          {
            title: "Submit Visa Application to VFS Global",
            description: "Schedule appointment and lodge biometric package.",
            assignedUserId: exec1.id,
            status: "COMPLETED",
            priority: "HIGH",
            completedAt: new Date(),
          },
        ],
      },
      activities: {
        create: [
          {
            userId: manager1.id,
            action: "STATUS_CHANGED",
            fieldChanged: "status",
            oldValue: "UNDER_REVIEW",
            newValue: "COMPLETED",
            notes: "Application successfully completed and signed off.",
          },
          {
            userId: null,
            action: "EXTERNAL_SYNC_SUCCESS",
            notes: "Synchronized with external system. External Ref: EXT-REF-992014A",
          },
        ],
      },
      syncRecords: {
        create: {
          idempotencyKey: "IDEMP-APP-2026-0005-v5",
          status: "SYNCED",
          attemptCount: 1,
          externalReference: "EXT-REF-992014A",
          lastAttemptedAt: new Date(),
          payload: JSON.stringify({
            applicationId: "APP-2026-0005",
            customerName: "David Raj",
            customerEmail: "david.Raj@globex.org",
            title: "UK Skilled Worker Visa Sponsorship",
            type: "VISA_PROCESSING",
            completedAt: new Date().toISOString(),
            totalWorkItems: 2,
          }),
        },
      },
    },
  });

  // APP-2026-0006: COMPLETED with FAILED Sync (Ready for one-click Retry testing!)
  const app6 = await prisma.application.create({
    data: {
      id: "APP-2026-0006",
      customerId: customer1.id,
      title: "Business Visitor Expedited Pass",
      type: "VISA_PROCESSING",
      description: "Multiple entry Schengen business visa facilitation.",
      status: "COMPLETED",
      priority: "LOW",
      assignedUserId: exec2.id,
      teamId: teamAlpha.id,
      version: 5,
      completedAt: new Date(),
      workItems: {
        create: [
          {
            title: "Gather Corporate Invitation Letter",
            description: "Host company invitation from Berlin headquarters.",
            assignedUserId: exec2.id,
            status: "COMPLETED",
            priority: "MEDIUM",
            completedAt: new Date(),
          },
        ],
      },
      activities: {
        create: [
          {
            userId: manager1.id,
            action: "STATUS_CHANGED",
            fieldChanged: "status",
            oldValue: "UNDER_REVIEW",
            newValue: "COMPLETED",
            notes: "Application marked as completed.",
          },
          {
            userId: null,
            action: "EXTERNAL_SYNC_FAILED",
            notes: "External sync failed (Attempt 1): External Gateway 503: Service temporarily unavailable",
          },
        ],
      },
      syncRecords: {
        create: {
          idempotencyKey: "IDEMP-APP-2026-0006-v5",
          status: "FAILED",
          attemptCount: 1,
          lastError: "External Gateway 503: Service temporarily unavailable",
          lastAttemptedAt: new Date(),
          payload: JSON.stringify({
            applicationId: "APP-2026-0006",
            customerName: "Ramesh Soppari",
            customerEmail: "ramesh.soppari@example.com",
            title: "Business Visitor Expedited Pass",
            type: "VISA_PROCESSING",
            completedAt: new Date().toISOString(),
            totalWorkItems: 1,
          }),
        },
      },
    },
  });

  console.log("? Seeding completed successfully!");
  console.log("\n================ DEMO CREDENTIALS ================");
  console.log("?? Administrator:  admin@example.com      | Password123! (Full global access)");
  console.log("?? Manager (Alpha): manager1@example.com  | Password123! (Alpha Team scope)");
  console.log("?? Manager (Beta):  manager2@example.com  | Password123! (Beta Team scope)");
  console.log("?? Executive (Alpha): executive1@example.com | Password123! (Assigned apps only)");
  console.log("?? Executive (Beta):  laxman@gmail.com | Password123! (Beta assigned apps)");
  console.log("====================================================\n");
}

main()
  .catch((e) => {
    console.error("? Seeding error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
