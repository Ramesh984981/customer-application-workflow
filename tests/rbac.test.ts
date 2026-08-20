import { RbacGuard } from "../src/server/middleware/rbac";
import { SessionUser } from "../src/lib/types";

export function testRbacGuard() {
  console.log("\n? Running RBAC & Authorization Unit Tests...");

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

  const adminUser: SessionUser = { id: "u-admin", name: "Admin", email: "admin@test.com", role: "ADMIN" };
  const managerAlpha: SessionUser = { id: "u-mgr1", name: "Mgr Alpha", email: "m1@test.com", role: "MANAGER", teamId: "team-alpha" };
  const managerBeta: SessionUser = { id: "u-mgr2", name: "Mgr Beta", email: "m2@test.com", role: "MANAGER", teamId: "team-beta" };
  const execAlpha1: SessionUser = { id: "u-exec1", name: "Exec Alpha 1", email: "e1@test.com", role: "EXECUTIVE", teamId: "team-alpha" };
  const execAlpha2: SessionUser = { id: "u-exec2", name: "Exec Alpha 2", email: "e2@test.com", role: "EXECUTIVE", teamId: "team-alpha" };

  const appAlpha = { id: "app-1", assignedUserId: "u-exec1", teamId: "team-alpha" };
  const appBeta = { id: "app-2", assignedUserId: "u-exec3", teamId: "team-beta" };

  // View Permissions
  assert(RbacGuard.canViewApplication(adminUser, appAlpha), "Admin can view any application");
  assert(RbacGuard.canViewApplication(managerAlpha, appAlpha), "Manager Alpha can view team Alpha application");
  assert(!RbacGuard.canViewApplication(managerAlpha, appBeta), "Manager Alpha CANNOT view team Beta application");
  assert(RbacGuard.canViewApplication(execAlpha1, appAlpha), "Executive can view their assigned application");
  assert(!RbacGuard.canViewApplication(execAlpha2, appAlpha), "Executive CANNOT view another executive's application");

  // Assignment Permissions
  assert(RbacGuard.canAssignApplication(adminUser, appAlpha, "u-exec1", "team-alpha"), "Admin can assign across any team");
  assert(RbacGuard.canAssignApplication(managerAlpha, appAlpha, "u-exec2", "team-alpha"), "Manager Alpha can assign within team Alpha");
  assert(!RbacGuard.canAssignApplication(managerAlpha, appAlpha, "u-exec3", "team-beta"), "Manager Alpha CANNOT assign to team Beta user");
  assert(!RbacGuard.canAssignApplication(execAlpha1, appAlpha, "u-exec2", "team-alpha"), "Executive CANNOT assign applications");

  // Work Item Permissions
  assert(RbacGuard.canManageWorkItem(adminUser, appAlpha), "Admin can manage work items");
  assert(RbacGuard.canManageWorkItem(managerAlpha, appAlpha), "Manager can manage work items for team");
  assert(!RbacGuard.canManageWorkItem(managerBeta, appAlpha), "Manager Beta CANNOT manage work items for Alpha app");
  assert(RbacGuard.canManageWorkItem(execAlpha1, appAlpha), "Executive can manage work items on assigned app");
  assert(!RbacGuard.canManageWorkItem(execAlpha2, appAlpha), "Executive CANNOT manage work items on unassigned app");

  // Sync Retry Permissions
  assert(RbacGuard.canRetrySync(adminUser, appAlpha), "Admin can retry external sync");
  assert(RbacGuard.canRetrySync(managerAlpha, appAlpha), "Manager Alpha can retry sync for team Alpha");
  assert(!RbacGuard.canRetrySync(execAlpha1, appAlpha), "Executive CANNOT retry sync operations");

  console.log(`  Summary: ${passed} passed, ${failed} failed`);
  if (failed > 0) throw new Error("RBAC tests failed.");
}
