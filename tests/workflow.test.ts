import { WorkflowEngine } from "../src/server/services/workflow.engine";
import { ApplicationStatus } from "../src/lib/types";

export function testWorkflowEngine() {
  console.log("\n? Running WorkflowEngine Unit Tests...");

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

  // 1. Valid Transitions
  const valid1 = WorkflowEngine.validateTransition("NEW", "IN_PROGRESS", "ADMIN");
  assert(valid1.allowed, "NEW -> IN_PROGRESS is allowed");

  const valid2 = WorkflowEngine.validateTransition("NEW", "WAITING_FOR_INFORMATION", "MANAGER");
  assert(valid2.allowed, "NEW -> WAITING_FOR_INFORMATION is allowed");

  const valid3 = WorkflowEngine.validateTransition("WAITING_FOR_INFORMATION", "IN_PROGRESS", "EXECUTIVE");
  assert(valid3.allowed, "WAITING_FOR_INFORMATION -> IN_PROGRESS is allowed");

  const valid4 = WorkflowEngine.validateTransition("IN_PROGRESS", "UNDER_REVIEW", "EXECUTIVE");
  assert(valid4.allowed, "IN_PROGRESS -> UNDER_REVIEW is allowed");

  const valid5 = WorkflowEngine.validateTransition("UNDER_REVIEW", "COMPLETED", "MANAGER");
  assert(valid5.allowed, "UNDER_REVIEW -> COMPLETED is allowed");

  // 2. Invalid Transitions
  const invalid1 = WorkflowEngine.validateTransition("NEW", "COMPLETED", "ADMIN");
  assert(!invalid1.allowed, "NEW -> COMPLETED is strictly rejected");

  const invalid2 = WorkflowEngine.validateTransition("NEW", "UNDER_REVIEW", "MANAGER");
  assert(!invalid2.allowed, "NEW -> UNDER_REVIEW is rejected");

  const invalid3 = WorkflowEngine.validateTransition("WAITING_FOR_INFORMATION", "COMPLETED", "ADMIN");
  assert(!invalid3.allowed, "WAITING_FOR_INFORMATION -> COMPLETED is rejected");

  // 3. Terminal State Check
  const terminal = WorkflowEngine.validateTransition("COMPLETED", "IN_PROGRESS", "ADMIN");
  assert(!terminal.allowed && terminal.reason?.includes("terminal"), "COMPLETED is a terminal state that cannot transition");

  // 4. Same State Check
  const sameState = WorkflowEngine.validateTransition("IN_PROGRESS", "IN_PROGRESS", "ADMIN");
  assert(!sameState.allowed, "Transitioning to identical state is rejected");

  console.log(`  Summary: ${passed} passed, ${failed} failed`);
  if (failed > 0) throw new Error("WorkflowEngine tests failed.");
}
