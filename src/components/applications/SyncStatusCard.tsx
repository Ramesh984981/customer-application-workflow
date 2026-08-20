"use client";

import React, { useState } from "react";
import { RefreshCw, CheckCircle, AlertTriangle, Clock, ExternalLink, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { formatDate } from "@/lib/utils";
import { SessionUser } from "@/lib/types";

interface SyncRecord {
  id: string;
  idempotencyKey: string;
  status: "PENDING" | "SYNCED" | "FAILED";
  attemptCount: number;
  lastError?: string | null;
  lastAttemptedAt?: string | null;
  externalReference?: string | null;
  createdAt: string;
}

interface SyncStatusCardProps {
  applicationId: string;
  isCompleted: boolean;
  syncRecords: SyncRecord[];
  user: SessionUser;
  onRefresh: () => void;
}

export function SyncStatusCard({
  applicationId,
  isCompleted,
  syncRecords,
  user,
  onRefresh,
}: SyncStatusCardProps) {
  const [isRetrying, setIsRetrying] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const latestSync = syncRecords[0];
  const canRetry = (user.role === "ADMIN" || user.role === "MANAGER") && isCompleted;

  const handleRetry = async () => {
    setIsRetrying(true);
    setActionError(null);
    try {
      let endpoint = latestSync
        ? `/api/sync/${latestSync.id}/retry`
        : `/api/applications/${applicationId}/sync`;

      const res = await fetch(endpoint, { method: "POST" });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error?.message || "Retry failed");
      }
      onRefresh();
    } catch (err: any) {
      setActionError(err.message);
    } finally {
      setIsRetrying(false);
    }
  };

  if (!isCompleted && syncRecords.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-900">External System Synchronization</h4>
            <p className="text-xs text-slate-500 mt-0.5">
              Decoupled integration will automatically trigger once the application reaches <strong>COMPLETED</strong>.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const isSynced = latestSync?.status === "SYNCED";
  const isFailed = latestSync?.status === "FAILED";

  return (
    <div
      className={`rounded-xl border p-6 shadow-xs transition-all ${
        isSynced
          ? "border-emerald-200 bg-emerald-50/30"
          : isFailed
          ? "border-rose-200 bg-rose-50/30"
          : "border-slate-200 bg-white"
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/60">
        <div className="flex items-center gap-3">
          <div
            className={`h-10 w-10 rounded-xl flex items-center justify-center ${
              isSynced
                ? "bg-emerald-100 text-emerald-700"
                : isFailed
                ? "bg-rose-100 text-rose-700"
                : "bg-amber-100 text-amber-700"
            }`}
          >
            {isSynced ? (
              <CheckCircle className="h-5 w-5" />
            ) : isFailed ? (
              <AlertTriangle className="h-5 w-5" />
            ) : (
              <RefreshCw className="h-5 w-5 animate-spin" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-bold text-slate-900">External Clearing House Sync</h4>
              <span
                className={`px-2 py-0.5 text-[11px] font-bold rounded-full border ${
                  isSynced
                    ? "bg-emerald-100 text-emerald-800 border-emerald-200"
                    : isFailed
                    ? "bg-rose-100 text-rose-800 border-rose-200"
                    : "bg-amber-100 text-amber-800 border-amber-200"
                }`}
              >
                {latestSync?.status || "PENDING"}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Idempotent synchronization ensures zero duplicate partner records.
            </p>
          </div>
        </div>

        {canRetry && (
          <Button
            size="sm"
            variant={isFailed ? "danger" : "outline"}
            isLoading={isRetrying}
            onClick={handleRetry}
          >
            <RefreshCw className="h-3.5 w-3.5 mr-1" />
            <span>{isFailed ? "Retry Failed Sync" : "Re-trigger Sync"}</span>
          </Button>
        )}
      </div>

      {actionError && (
        <div className="mt-3 text-xs text-rose-600 bg-rose-100/80 p-2.5 rounded-lg">
          {actionError}
        </div>
      )}

      {/* Sync Metadata Details */}
      {latestSync && (
        <div className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
          <div className="rounded-lg bg-white/70 p-3 border border-slate-200/70">
            <span className="text-slate-400 block text-[11px] font-medium">External Reference ID</span>
            <span className="font-mono font-bold text-slate-800 text-xs">
              {latestSync.externalReference || "â€”"}
            </span>
          </div>
          <div className="rounded-lg bg-white/70 p-3 border border-slate-200/70">
            <span className="text-slate-400 block text-[11px] font-medium">Idempotency Key</span>
            <span className="font-mono text-slate-700 text-[11px] truncate block" title={latestSync.idempotencyKey}>
              {latestSync.idempotencyKey}
            </span>
          </div>
          <div className="rounded-lg bg-white/70 p-3 border border-slate-200/70">
            <span className="text-slate-400 block text-[11px] font-medium">Attempt Count</span>
            <span className="font-semibold text-slate-800">{latestSync.attemptCount} attempt(s)</span>
          </div>
          <div className="rounded-lg bg-white/70 p-3 border border-slate-200/70">
            <span className="text-slate-400 block text-[11px] font-medium">Last Attempted</span>
            <span className="text-slate-700">{formatDate(latestSync.lastAttemptedAt)}</span>
          </div>
        </div>
      )}

      {latestSync?.lastError && (
        <div className="mt-3 rounded-lg bg-rose-100/60 border border-rose-200 p-3 text-xs text-rose-800">
          <strong>Failure Diagnostic:</strong> {latestSync.lastError}
        </div>
      )}
    </div>
  );
}
