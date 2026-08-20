import { ApplicationStatus, UserRole } from "@/lib/types";

export interface WorkflowTransitionResult {
  allowed: boolean;
  reason?: string;
}

export class WorkflowEngine {
  /**
   * Transition map defining all strictly allowed status moves
   */
  private static readonly VALID_TRANSITIONS: Record<ApplicationStatus, ApplicationStatus[]> = {
    NEW: ["WAITING_FOR_INFORMATION", "IN_PROGRESS"],
    WAITING_FOR_INFORMATION: ["IN_PROGRESS"],
    IN_PROGRESS: ["WAITING_FOR_INFORMATION", "UNDER_REVIEW"],
    UNDER_REVIEW: ["IN_PROGRESS", "COMPLETED"],
    COMPLETED: [], // Terminal state
  };

  /**
   * Get all allowed next transitions for a given status
   */
  static getAvailableTransitions(currentStatus: ApplicationStatus): ApplicationStatus[] {
    return this.VALID_TRANSITIONS[currentStatus] || [];
  }

  /**
   * Validate if a transition from currentStatus to targetStatus is permitted
   */
  static validateTransition(
    currentStatus: ApplicationStatus,
    targetStatus: ApplicationStatus,
    userRole: UserRole
  ): WorkflowTransitionResult {
    if (currentStatus === targetStatus) {
      return {
        allowed: false,
        reason: `Application is already in status ${currentStatus}.`,
      };
    }

    if (currentStatus === "COMPLETED") {
      return {
        allowed: false,
        reason: "Completed applications are in a terminal state and cannot be transitioned.",
      };
    }

    const allowedNext = this.VALID_TRANSITIONS[currentStatus] || [];

    if (!allowedNext.includes(targetStatus)) {
      return {
        allowed: false,
        reason: `Invalid transition: cannot move from '${currentStatus}' to '${targetStatus}'. Allowed next states are: ${
          allowedNext.length > 0 ? allowedNext.join(", ") : "None"
        }.`,
      };
    }

    return { allowed: true };
  }
}
