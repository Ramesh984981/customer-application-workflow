import { ExternalSyncService } from "../src/server/services/external-sync.service";
import { prisma } from "../src/server/db";

export async function testSyncAndIdempotency() {
  console.log("\n? Running External Sync & Idempotency Tests...");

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

  // 1. Idempotency Key Generation
  const key1 = ExternalSyncService.generateIdempotencyKey("APP-TEST-01", 1);
  const key2 = ExternalSyncService.generateIdempotencyKey("APP-TEST-01", 1);
  const key3 = ExternalSyncService.generateIdempotencyKey("APP-TEST-01", 2);

  assert(key1 === key2, "Same application and version produce deterministic identical idempotency key");
  assert(key1 !== key3, "New application version produces distinct idempotency key");

  // 2. Successful Sync Execution
  const syncResult = await ExternalSyncService.triggerSyncForApplication("APP-2026-0005");
  assert(syncResult !== null, "Sync trigger completes and returns a sync record");
  assert(syncResult.status === "SYNCED", "Sync status transitions to SYNCED on success");

  // 3. Retry on Failed Sync Record
  const failedRecord = await prisma.syncRecord.findFirst({
    where: { status: "FAILED" },
  });

  if (failedRecord) {
    const retried = await ExternalSyncService.retrySync(failedRecord.id);
    assert(retried.attemptCount > failedRecord.attemptCount, "Retry increments attempt count");
  }

  console.log(`  Summary: ${passed} passed, ${failed} failed`);
  if (failed > 0) throw new Error("Sync tests failed.");
}
