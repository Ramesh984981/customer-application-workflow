import crypto from "crypto";
import { prisma } from "../db";
import { ActivityService } from "./activity.service";

export interface SyncPayload {
  applicationId: string;
  customerName: string;
  customerEmail: string;
  title: string;
  type: string;
  completedAt: string;
  totalWorkItems: number;
}

export interface MockExternalResponse {
  success: boolean;
  externalReference?: string;
  error?: string;
  statusCode: number;
}

export class ExternalSyncService {
  /**
   * Generate an idempotency key for application sync
   */
  static generateIdempotencyKey(applicationId: string, version: number): string {
    const raw = `${applicationId}-v${version}`;
    return "IDEMP-" + crypto.createHash("sha256").update(raw).digest("hex").slice(0, 16);
  }

  /**
   * Call the Mock External Partner Service
   */
  static async callMockExternalService(
    payload: SyncPayload,
    idempotencyKey: string
  ): Promise<MockExternalResponse> {
    // Artificial latency simulation (100ms - 300ms)
    await new Promise((resolve) => setTimeout(resolve, 150));

    // Check failure simulation toggle from env if configured
    const failureRate = parseFloat(process.env.MOCK_EXTERNAL_FAILURE_RATE || "0.0");
    if (Math.random() < failureRate) {
      return {
        success: false,
        error: "External Gateway 503: Service temporarily unavailable",
        statusCode: 503,
      };
    }

    // Success response with generated external reference
    const extRef = "EXT-REF-" + Math.random().toString(36).substring(2, 9).toUpperCase();
    return {
      success: true,
      externalReference: extRef,
      statusCode: 200,
    };
  }

  /**
   * Trigger synchronization for a completed application
   * Asynchronous & resilient: Never throws unhandled errors that would block status transition.
   */
  static async triggerSyncForApplication(
    applicationId: string,
    userId?: string
  ): Promise<any> {
    try {
      const app = await prisma.application.findUnique({
        where: { id: applicationId },
        include: {
          customer: true,
          workItems: true,
          syncRecords: { orderBy: { createdAt: "desc" }, take: 1 },
        },
      });

      if (!app) {
        console.error(`[ExternalSyncService] Application ${applicationId} not found.`);
        return null;
      }

      // Check if already successfully synced
      const latestSync = app.syncRecords[0];
      if (latestSync && latestSync.status === "SYNCED") {
        console.log(`[ExternalSyncService] App ${applicationId} is already SYNCED.`);
        return latestSync;
      }

      const idempotencyKey = latestSync?.idempotencyKey || this.generateIdempotencyKey(app.id, app.version);

      // Build payload snapshot
      const payload: SyncPayload = {
        applicationId: app.id,
        customerName: `${app.customer.firstName} ${app.customer.lastName}`,
        customerEmail: app.customer.email,
        title: app.title,
        type: app.type,
        completedAt: (app.completedAt || new Date()).toISOString(),
        totalWorkItems: app.workItems.length,
      };

      // Create or get pending sync record
      let syncRecord = await prisma.syncRecord.findUnique({
        where: { idempotencyKey },
      });

      if (!syncRecord) {
        syncRecord = await prisma.syncRecord.create({
          data: {
            applicationId: app.id,
            idempotencyKey,
            status: "PENDING",
            attemptCount: 0,
            payload: JSON.stringify(payload),
          },
        });
      }

      // Execute mock external sync
      const result = await this.callMockExternalService(payload, idempotencyKey);
      const attemptCount = syncRecord.attemptCount + 1;

      if (result.success) {
        const updated = await prisma.syncRecord.update({
          where: { id: syncRecord.id },
          data: {
            status: "SYNCED",
            attemptCount,
            externalReference: result.externalReference,
            lastAttemptedAt: new Date(),
            lastError: null,
          },
        });

        await ActivityService.log({
          applicationId: app.id,
          userId: userId || null,
          action: "EXTERNAL_SYNC_SUCCESS",
          notes: `Synchronized with external system. External Ref: ${result.externalReference}`,
        });

        return updated;
      } else {
        const updated = await prisma.syncRecord.update({
          where: { id: syncRecord.id },
          data: {
            status: "FAILED",
            attemptCount,
            lastAttemptedAt: new Date(),
            lastError: result.error || "Unknown external failure",
          },
        });

        await ActivityService.log({
          applicationId: app.id,
          userId: userId || null,
          action: "EXTERNAL_SYNC_FAILED",
          notes: `External sync failed (Attempt ${attemptCount}): ${result.error}`,
        });

        return updated;
      }
    } catch (err: any) {
      console.error("[ExternalSyncService] Unexpected error during sync:", err);
      // Resilience guarantee: never throw
      return null;
    }
  }

  /**
   * Manually retry a failed sync record
   */
  static async retrySync(syncRecordId: string, userId?: string) {
    const syncRecord = await prisma.syncRecord.findUnique({
      where: { id: syncRecordId },
      include: { application: { include: { customer: true, workItems: true } } },
    });

    if (!syncRecord) {
      throw new Error("SYNC_RECORD_NOT_FOUND");
    }

    if (syncRecord.status === "SYNCED") {
      return syncRecord; // Idempotent: already synced
    }

    const app = syncRecord.application;
    const payload: SyncPayload = syncRecord.payload
      ? JSON.parse(syncRecord.payload)
      : {
          applicationId: app.id,
          customerName: `${app.customer.firstName} ${app.customer.lastName}`,
          customerEmail: app.customer.email,
          title: app.title,
          type: app.type,
          completedAt: (app.completedAt || new Date()).toISOString(),
          totalWorkItems: app.workItems.length,
        };

    const result = await this.callMockExternalService(payload, syncRecord.idempotencyKey);
    const attemptCount = syncRecord.attemptCount + 1;

    if (result.success) {
      const updated = await prisma.syncRecord.update({
        where: { id: syncRecord.id },
        data: {
          status: "SYNCED",
          attemptCount,
          externalReference: result.externalReference,
          lastAttemptedAt: new Date(),
          lastError: null,
        },
      });

      await ActivityService.log({
        applicationId: app.id,
        userId: userId || null,
        action: "EXTERNAL_SYNC_RETRY_SUCCESS",
        notes: `External sync retry successful on attempt ${attemptCount}. External Ref: ${result.externalReference}`,
      });

      return updated;
    } else {
      const updated = await prisma.syncRecord.update({
        where: { id: syncRecord.id },
        data: {
          status: "FAILED",
          attemptCount,
          lastAttemptedAt: new Date(),
          lastError: result.error || "Retry failed",
        },
      });

      await ActivityService.log({
        applicationId: app.id,
        userId: userId || null,
        action: "EXTERNAL_SYNC_RETRY_FAILED",
        notes: `External sync retry failed on attempt ${attemptCount}: ${result.error}`,
      });

      return updated;
    }
  }
}
