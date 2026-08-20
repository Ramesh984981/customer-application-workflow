import { prisma } from "../db";

export interface LogActivityParams {
  applicationId: string;
  userId?: string | null;
  action: string;
  fieldChanged?: string | null;
  oldValue?: string | null;
  newValue?: string | null;
  notes?: string | null;
}

export class ActivityService {
  /**
   * Log an immutable activity entry
   */
  static async log(params: LogActivityParams) {
    try {
      return await prisma.activity.create({
        data: {
          applicationId: params.applicationId,
          userId: params.userId || null,
          action: params.action,
          fieldChanged: params.fieldChanged || null,
          oldValue: params.oldValue || null,
          newValue: params.newValue || null,
          notes: params.notes || null,
        },
      });
    } catch (err) {
      console.error("[ActivityService.log] Failed to log activity:", err);
      // Non-fatal, do not throw
    }
  }

  /**
   * Get all activities for an application
   */
  static async getForApplication(applicationId: string) {
    return prisma.activity.findMany({
      where: { applicationId },
      include: {
        user: {
          select: { id: true, name: true, email: true, role: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }
}
