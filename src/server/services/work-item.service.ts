import { prisma } from "../db";
import { ActivityService } from "./activity.service";
import { WorkItemStatus, ApplicationPriority } from "@/lib/types";

export interface CreateWorkItemInput {
  applicationId: string;
  title: string;
  description?: string;
  assignedUserId?: string | null;
  priority?: ApplicationPriority;
  dueDate?: string | null;
}

export class WorkItemService {
  /**
   * Create a new work item attached to an application
   */
  static async create(data: CreateWorkItemInput, currentUserId?: string) {
    const item = await prisma.workItem.create({
      data: {
        applicationId: data.applicationId,
        title: data.title.trim(),
        description: data.description?.trim() || null,
        assignedUserId: data.assignedUserId || null,
        priority: data.priority || "MEDIUM",
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        status: "TODO",
      },
      include: {
        assignedUser: { select: { id: true, name: true, email: true } },
      },
    });

    await ActivityService.log({
      applicationId: data.applicationId,
      userId: currentUserId || null,
      action: "WORK_ITEM_CREATED",
      notes: `Created work item "${item.title}"`,
    });

    return item;
  }

  /**
   * Update work item status
   */
  static async updateStatus(
    id: string,
    status: WorkItemStatus,
    currentUserId?: string
  ) {
    const existing = await prisma.workItem.findUnique({
      where: { id },
      include: { application: true },
    });

    if (!existing) {
      throw new Error("WORK_ITEM_NOT_FOUND");
    }

    const isCompleted = status === "COMPLETED";
    const updated = await prisma.workItem.update({
      where: { id },
      data: {
        status,
        completedAt: isCompleted ? new Date() : null,
      },
      include: {
        assignedUser: { select: { id: true, name: true, email: true } },
      },
    });

    await ActivityService.log({
      applicationId: existing.applicationId,
      userId: currentUserId || null,
      action: isCompleted ? "WORK_ITEM_COMPLETED" : "WORK_ITEM_STATUS_CHANGED",
      fieldChanged: "workItem.status",
      oldValue: existing.status,
      newValue: status,
      notes: `Work item "${existing.title}" moved to ${status}`,
    });

    return updated;
  }

  /**
   * Update work item details
   */
  static async update(
    id: string,
    data: {
      title?: string;
      description?: string | null;
      assignedUserId?: string | null;
      priority?: ApplicationPriority;
      dueDate?: string | null;
    },
    currentUserId?: string
  ) {
    const existing = await prisma.workItem.findUnique({
      where: { id },
      include: { assignedUser: true },
    });

    if (!existing) {
      throw new Error("WORK_ITEM_NOT_FOUND");
    }

    const updated = await prisma.workItem.update({
      where: { id },
      data: {
        ...(data.title && { title: data.title.trim() }),
        ...(data.description !== undefined && { description: data.description?.trim() || null }),
        ...(data.assignedUserId !== undefined && { assignedUserId: data.assignedUserId || null }),
        ...(data.priority && { priority: data.priority }),
        ...(data.dueDate !== undefined && {
          dueDate: data.dueDate ? new Date(data.dueDate) : null,
        }),
      },
      include: {
        assignedUser: { select: { id: true, name: true, email: true } },
      },
    });

    if (data.assignedUserId !== undefined && data.assignedUserId !== existing.assignedUserId) {
      await ActivityService.log({
        applicationId: existing.applicationId,
        userId: currentUserId || null,
        action: "WORK_ITEM_ASSIGNED",
        fieldChanged: "workItem.assignedUser",
        notes: `Assigned work item "${existing.title}" to ${
          updated.assignedUser?.name || "Unassigned"
        }`,
      });
    }

    return updated;
  }
}
