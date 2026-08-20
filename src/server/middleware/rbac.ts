import { SessionUser, UserRole } from "@/lib/types";

export interface ApplicationAccessContext {
  id: string;
  assignedUserId: string | null;
  teamId: string | null;
}

export class RbacGuard {
  /**
   * Determine if user can view an application
   */
  static canViewApplication(user: SessionUser, app: ApplicationAccessContext): boolean {
    if (user.role === "ADMIN") return true;
    if (user.role === "MANAGER") {
      // Manager can view applications belonging to their team or unassigned applications without team
      if (!app.teamId) return true;
      return user.teamId === app.teamId;
    }
    if (user.role === "EXECUTIVE") {
      // Executive can view applications assigned directly to them
      return app.assignedUserId === user.id;
    }
    return false;
  }

  /**
   * Determine if user can edit application info
   */
  static canEditApplication(user: SessionUser, app: ApplicationAccessContext): boolean {
    if (user.role === "ADMIN") return true;
    if (user.role === "MANAGER") {
      return !app.teamId || user.teamId === app.teamId;
    }
    if (user.role === "EXECUTIVE") {
      return app.assignedUserId === user.id;
    }
    return false;
  }

  /**
   * Determine if user can assign / reassign an application
   */
  static canAssignApplication(
    user: SessionUser,
    app: ApplicationAccessContext,
    targetUserId: string | null,
    targetUserTeamId?: string | null
  ): boolean {
    if (user.role === "ADMIN") return true;
    if (user.role === "MANAGER") {
      // Manager can only assign within their team
      if (!user.teamId) return false;
      if (app.teamId && app.teamId !== user.teamId) return false;
      if (targetUserTeamId && targetUserTeamId !== user.teamId) return false;
      return true;
    }
    // Executive cannot assign or reassign
    return false;
  }

  /**
   * Determine if user can transition status
   */
  static canTransitionStatus(user: SessionUser, app: ApplicationAccessContext): boolean {
    if (user.role === "ADMIN") return true;
    if (user.role === "MANAGER") {
      return !app.teamId || user.teamId === app.teamId;
    }
    if (user.role === "EXECUTIVE") {
      return app.assignedUserId === user.id;
    }
    return false;
  }

  /**
   * Determine if user can manage work items on this application
   */
  static canManageWorkItem(user: SessionUser, app: ApplicationAccessContext): boolean {
    if (user.role === "ADMIN") return true;
    if (user.role === "MANAGER") {
      return !app.teamId || user.teamId === app.teamId;
    }
    if (user.role === "EXECUTIVE") {
      return app.assignedUserId === user.id;
    }
    return false;
  }

  /**
   * Determine if user can retry sync
   */
  static canRetrySync(user: SessionUser, app: ApplicationAccessContext): boolean {
    if (user.role === "ADMIN") return true;
    if (user.role === "MANAGER") {
      return !app.teamId || user.teamId === app.teamId;
    }
    return false;
  }
}
