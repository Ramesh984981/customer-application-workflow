import { ApplicationService } from "../src/server/services/application.service";
import { prisma } from "../src/server/db";
import { SessionUser } from "../src/lib/types";

export async function testConcurrency() {
  console.log("\n? Running Optimistic Concurrency Control Tests...");

  let passed = 0;
  let failed = 0;

  function assert(condition: boolean, testName: string) {
    if (condition) {
      console.log(`  ? PASS: ${testName}`);
      passed++;
    } else {
      console.error(`  ? FAIL: ${testName}`);
      failed++;
    }
  }

  const adminDb = await prisma.user.findUnique({
    where: { email: "admin@example.com" },
  });

  const adminUser: SessionUser = {
    id: adminDb?.id || "admin-id",
    name: "Admin",
    email: "admin@example.com",
    role: "ADMIN",
  };

  const app = await prisma.application.findFirst({
    where: { id: "APP-2026-0001" },
  });

  if (!app) {
    throw new Error("Seed app APP-2026-0001 not found");
  }

  // 1. Successful update with matching version
  const currentVersion = app.version;
  const updated1 = await ApplicationService.update(
    app.id,
    { title: "Global Talent Visa Processing (Updated)", version: currentVersion },
    adminUser
  );
  assert(updated1.version === currentVersion + 1, "Successful update increments version from " + currentVersion + " to " + (currentVersion + 1));

  // 2. Conflict update with stale version
  let conflictCaught = false;
  try {
    // Attempt update with old stale version
    await ApplicationService.update(
      app.id,
      { title: "Concurrent Overwrite Attempt", version: currentVersion },
      adminUser
    );
  } catch (err: any) {
    if (err.message === "CONCURRENCY_CONFLICT") {
      conflictCaught = true;
    }
  }
  assert(conflictCaught, "Stale update with mismatched version is rejected with CONCURRENCY_CONFLICT (HTTP 409)");

  console.log(`  Summary: ${passed} passed, ${failed} failed`);
  if (failed > 0) throw new Error("Concurrency tests failed.");
}
