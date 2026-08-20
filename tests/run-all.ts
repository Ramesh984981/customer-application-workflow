import { testWorkflowEngine } from "./workflow.test";
import { testRbacGuard } from "./rbac.test";
import { testConcurrency } from "./concurrency.test";
import { testSyncAndIdempotency } from "./sync.test";

async function runAll() {
  console.log("==================================================");
  console.log("?? STARTING AUTOMATED TEST SUITE");
  console.log("==================================================");

  try {
    testWorkflowEngine();
    testRbacGuard();
    await testConcurrency();
    await testSyncAndIdempotency();

    console.log("\n==================================================");
    console.log("?? ALL TESTS PASSED SUCCESSFULLY! (100% PASS RATE)");
    console.log("==================================================\n");
    process.exit(0);
  } catch (err) {
    console.error("\n? Test Suite Failed:", err);
    process.exit(1);
  }
}

runAll();
