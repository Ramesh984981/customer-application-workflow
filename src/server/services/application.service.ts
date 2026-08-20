import { prisma } from "../db";
import { ApplicationFilters, ApplicationPriority, ApplicationStatus, SessionUser } from "@/lib/types";
import { RbacGuard } from "../middleware/rbac";
import { WorkflowEngine } from "./workflow.engine";
import { ActivityService } from "./activity.service";
import { ExternalSyncService } from "./external-sync.service";

export interface CreateApplicationInput {
  customerId: string;
  title: string;
  type: string;
  description: string;
  priority?: ApplicationPriority;
  assignedUserId?: string | null;
  teamId?: string | null;
}

export interface UpdateApplicationInput {
  title?: string;
  type?: string;
  description?: string;
  priority?: ApplicationPriority;
  version: number; // Required for optimistic locking
}

export class ApplicationService {
  /**
   * Generate sequential application ID (APP-2026-0001)
   */
  private static async generateAppId(): Promise<string> {
    const year = new Date().getFullYear();
    const count = await prisma.application.count();
    const seq = (count + 1).toString().padStart(4, "0");
    return `APP-${year}-${seq}`;
  }

  /**
   * Create a new application
   */
  static async create(data: CreateApplicationInput, user: SessionUser) {
    const customer = await prisma.customer.findUnique({
      where: { id: data.customerId },
    });

    if (!customer) {
      throw new Error("CUSTOMER_NOT_FOUND");
    }

    // Auto-resolve team from assigned user if not explicitly passed
    let resolvedTeamId = data.teamId || null;
    if (data.assignedUserId && !resolvedTeamId) {
      const assignedUser = await prisma.user.findUnique({
        where: { id: data.assignedUserId },
      });
      if (assignedUser?.teamId) {
        resolvedTeamId = assignedUser.teamId;
      }
    }

    // If manager created it without explicit team, default to manager's team
    if (!resolvedTeamId && user.role === "MANAGER" && user.teamId) {
      resolvedTeamId = user.teamId;
    }

    const appId = await this.generateAppId();

    const application = await prisma.application.create({
      data: {
        id: appId,
        customerId: data.customerId,
        title: data.title.trim(),
        type: data.type,
        description: data.description.trim(),
        status: "NEW",
        priority: data.priority || "MEDIUM",
        assignedUserId: data.assignedUserId || null,
        teamId: resolvedTeamId,
        version: 1,
      },
      include: {
        customer: true,
        assignedUser: { select: { id: true, name: true, email: true, role: true } },
        team: true,
      },
    });

    await ActivityService.log({
      applicationId: application.id,
      userId: user.id,
      action: "APPLICATION_CREATED",
      notes: `Application "${application.title}" created with status NEW.`,
    });

    return application;
  }

  /**
   * Get single application by ID with RBAC check
   */
  static async getById(id: string, user: SessionUser) {
    const app = await prisma.application.findUnique({
      where: { id },
      include: {
        customer: true,
        assignedUser: {
          select: { id: true, name: true, email: true, role: true, teamId: true },
        },
        team: true,
        workItems: {
          include: {
            assignedUser: { select: { id: true, name: true, email: true } },
          },
          orderBy: { createdAt: "desc" },
        },
        activities: {
          include: {
            user: { select: { id: true, name: true, email: true, role: true } },
          },
          orderBy: { createdAt: "desc" },
        },
        syncRecords: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!app) {
      return null;
    }

    const canView = RbacGuard.canViewApplication(user, {
      id: app.id,
      assignedUserId: app.assignedUserId,
      teamId: app.teamId,
    });

    if (!canView) {
      throw new Error("FORBIDDEN");
    }

    return app;
  }

  /**
   * List and filter applications with RBAC scoping & pagination
   */
  static async list(filters: ApplicationFilters, user: SessionUser) {
    const page = Math.max(1, Number(filters.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(filters.limit) || 10));
    const skip = (page - 1) * limit;

    const where: any = {};

    // RBAC Scoping
    if (user.role === "EXECUTIVE") {
      where.assignedUserId = user.id;
    } else if (user.role === "MANAGER") {
      if (user.teamId) {
        where.OR = [
          { teamId: user.teamId },
          { teamId: null, assignedUserId: null }, // unassigned
        ];
      }
    }

    // Filter by search (App ID or Customer info)
    if (filters.search && filters.search.trim()) {
      const q = filters.search.trim();
      const searchConditions = [
        { id: { contains: q } },
        { title: { contains: q } },
        { customer: { firstName: { contains: q } } },
        { customer: { lastName: { contains: q } } },
        { customer: { email: { contains: q } } },
      ];

      if (where.OR) {
        where.AND = [{ OR: where.OR }, { OR: searchConditions }];
        delete where.OR;
      } else {
        where.OR = searchConditions;
      }
    }

    // Direct filters
    if (filters.status) {
      where.status = filters.status;
    }
    if (filters.priority) {
      where.priority = filters.priority;
    }
    if (filters.assignedUserId && user.role !== "EXECUTIVE") {
      where.assignedUserId = filters.assignedUserId === "unassigned" ? null : filters.assignedUserId;
    }
    if (filters.teamId && user.role === "ADMIN") {
      where.teamId = filters.teamId;
    }
    if (filters.customerId) {
      where.customerId = filters.customerId;
    }
    if (filters.startDate || filters.endDate) {
      where.createdAt = {};
      if (filters.startDate) {
        where.createdAt.gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        where.createdAt.lte = new Date(filters.endDate);
      }
    }

    const [applications, total] = await Promise.all([
      prisma.application.findMany({
        where,
        include: {
          customer: { select: { id: true, firstName: true, lastName: true, email: true } },
          assignedUser: { select: { id: true, name: true, email: true } },
          team: { select: { id: true, name: true } },
          _count: { select: { workItems: true } },
          syncRecords: { orderBy: { createdAt: "desc" }, take: 1 },
        },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      prisma.application.count({ where }),
    ]);

    return {
      applications,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  /**
   * Update application with Optimistic Concurrency Control (version checking)
   */
  static async update(id: string, data: UpdateApplicationInput, user: SessionUser) {
    const existing = await prisma.application.findUnique({
      where: { id },
      include: { assignedUser: true, team: true },
    });

    if (!existing) {
      throw new Error("APPLICATION_NOT_FOUND");
    }

    const canEdit = RbacGuard.canEditApplication(user, {
      id: existing.id,
      assignedUserId: existing.assignedUserId,
      teamId: existing.teamId,
    });

    if (!canEdit) {
      throw new Error("FORBIDDEN");
    }

    // Optimistic Concurrency Check
    if (existing.version !== data.version) {
      throw new Error("CONCURRENCY_CONFLICT");
    }

    const updated = await prisma.application.update({
      where: { id },
      data: {
        ...(data.title && { title: data.title.trim() }),
        ...(data.type && { type: data.type }),
        ...(data.description && { description: data.description.trim() }),
        ...(data.priority && { priority: data.priority }),
        version: existing.version + 1,
      },
      include: {
        customer: true,
        assignedUser: true,
        team: true,
      },
    });

    await ActivityService.log({
      applicationId: id,
      userId: user.id,
      action: "APPLICATION_UPDATED",
      notes: "Application details updated.",
    });

    return updated;
  }

  /**
   * Assign or Reassign an application
   */
  static async assign(
    id: string,
    assignedUserId: string | null,
    user: SessionUser
  ) {
    const existing = await prisma.application.findUnique({
      where: { id },
      include: { assignedUser: true, team: true },
    });

    if (!existing) {
      throw new Error("APPLICATION_NOT_FOUND");
    }

    let targetUser = null;
    if (assignedUserId) {
      targetUser = await prisma.user.findUnique({
        where: { id: assignedUserId },
      });
      if (!targetUser) {
        throw new Error("USER_NOT_FOUND");
      }
    }

    const canAssign = RbacGuard.canAssignApplication(
      user,
      {
        id: existing.id,
        assignedUserId: existing.assignedUserId,
        teamId: existing.teamId,
      },
      assignedUserId,
      targetUser?.teamId
    );

    if (!canAssign) {
      throw new Error("FORBIDDEN");
    }

    const newTeamId = targetUser?.teamId || existing.teamId;

    const updated = await prisma.application.update({
      where: { id },
      data: {
        assignedUserId: assignedUserId || null,
        teamId: newTeamId,
        version: existing.version + 1,
      },
      include: {
        assignedUser: { select: { id: true, name: true, email: true } },
        team: true,
      },
    });

    const isReassign = Boolean(existing.assignedUserId);
    await ActivityService.log({
      applicationId: id,
      userId: user.id,
      action: isReassign ? "APPLICATION_REASSIGNED" : "APPLICATION_ASSIGNED",
      fieldChanged: "assignedUser",
      oldValue: existing.assignedUser?.name || "Unassigned",
      newValue: updated.assignedUser?.name || "Unassigned",
      notes: `Application ${isReassign ? "reassigned" : "assigned"} to ${
        updated.assignedUser?.name || "Unassigned"
      }`,
    });

    return updated;
  }

  /**
   * Transition workflow status
   */
  static async transitionStatus(
    id: string,
    targetStatus: ApplicationStatus,
    user: SessionUser
  ) {
    const existing = await prisma.application.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new Error("APPLICATION_NOT_FOUND");
    }

    const canTransition = RbacGuard.canTransitionStatus(user, {
      id: existing.id,
      assignedUserId: existing.assignedUserId,
      teamId: existing.teamId,
    });

    if (!canTransition) {
      throw new Error("FORBIDDEN");
    }

    // State machine transition validation
    const validation = WorkflowEngine.validateTransition(
      existing.status as ApplicationStatus,
      targetStatus,
      user.role
    );

    if (!validation.allowed) {
      const err: any = new Error(validation.reason || "INVALID_TRANSITION");
      err.code = "INVALID_WORKFLOW_TRANSITION";
      throw err;
    }

    const isCompleting = targetStatus === "COMPLETED";

    const updated = await prisma.application.update({
      where: { id },
      data: {
        status: targetStatus,
        completedAt: isCompleting ? new Date() : existing.completedAt,
        version: existing.version + 1,
      },
      include: {
        customer: true,
        assignedUser: { select: { id: true, name: true, email: true } },
        team: true,
      },
    });

    await ActivityService.log({
      applicationId: id,
      userId: user.id,
      action: "STATUS_CHANGED",
      fieldChanged: "status",
      oldValue: existing.status,
      newValue: targetStatus,
      notes: `Application status transitioned from ${existing.status} to ${targetStatus}`,
    });

    // If completed, trigger external synchronization (non-blocking resilience)
    if (isCompleting) {
      // Intentionally decoupled with async execution
      ExternalSyncService.triggerSyncForApplication(id, user.id).catch((err) => {
        console.error("[ApplicationService] Non-fatal background sync error:", err);
      });
    }

    return updated;
  }
}
