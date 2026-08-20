"use client";

import React, { useState } from "react";
import { Check, ArrowRight, AlertCircle, Clock, CheckCircle2, RefreshCw } from "lucide-react";
import { ApplicationStatus, SessionUser } from "@/lib/types";
import { Button } from "@/components/ui/Button";

const WORKFLOW_STAGES: { id: ApplicationStatus; label: string; description: string }[] = [
  { id: "NEW", label: "New", description: "Created & awaiting triage" },
  { id: "WAITING_FOR_INFORMATION", label: "Waiting Info", description: "Customer documentation pending" },
  { id: "IN_PROGRESS", label: "In Progress", description: "Active processing & review" },
  { id: "UNDER_REVIEW", label: "Under Review", description: "Final quality & managerial check" },
  { id: "COMPLETED", label: "Completed", description: "Approved & synced externally" },
];

const VALID_TRANSITIONS: Record<ApplicationStatus, ApplicationStatus[]> = {
  NEW: ["WAITING_FOR_INFORMATION", "IN_PROGRESS"],
  WAITING_FOR_INFORMATION: ["IN_PROGRESS"],
  IN_PROGRESS: ["WAITING_FOR_INFORMATION", "UNDER_REVIEW"],
  UNDER_REVIEW: ["IN_PROGRESS", "COMPLETED"],
  COMPLETED: [],
};

interface WorkflowStepperProps {
  applicationId: string;
  currentStatus: ApplicationStatus;
  user: SessionUser;
  onStatusChange: () => void;
}

export function WorkflowStepper({
  applicationId,
  currentStatus,
  user,
  onStatusChange,
}: WorkflowStepperProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const availableNextStates = VALID_TRANSITIONS[currentStatus] || [];
  const currentIndex = WORKFLOW_STAGES.findIndex((s) => s.id === currentStatus);

  const handleTransition = async (targetStatus: ApplicationStatus) => {
    setIsUpdating(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/applications/${applicationId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: targetStatus }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error?.message || "Failed to update status");
      }

      onStatusChange();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-6">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Application Processing Stage</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Strict state machine enforcement. Arbitrary or reverse transitions are prohibited.
          </p>
        </div>
        {currentStatus === "COMPLETED" && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
            <CheckCircle2 className="h-4 w-4" /> Application Completed
          </span>
        )}
      </div>

      {/* Stepper Pipeline */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3 mb-6">
        {WORKFLOW_STAGES.map((stage, idx) => {
          const isPast = idx < currentIndex;
          const isCurrent = stage.id === currentStatus;
          const isAllowedNext = availableNextStates.includes(stage.id);

          return (
            <div
              key={stage.id}
              className={`relative rounded-xl p-3.5 border transition-all ${
                isCurrent
                  ? "border-indigo-500 bg-indigo-50/40 ring-2 ring-indigo-500/20 shadow-xs"
                  : isPast
                  ? "border-emerald-200 bg-emerald-50/20"
                  : isAllowedNext
                  ? "border-dashed border-indigo-300 bg-white"
                  : "border-slate-200 bg-slate-50/50 opacity-60"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span
                  className={`h-6 w-6 rounded-full text-xs font-bold flex items-center justify-center ${
                    isCurrent
                      ? "bg-indigo-600 text-white"
                      : isPast
                      ? "bg-emerald-600 text-white"
                      : "bg-slate-200 text-slate-600"
                  }`}
                >
                  {isPast ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                </span>
                {isCurrent && (
                  <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider">
                    Active
                  </span>
                )}
                {isAllowedNext && !isCurrent && (
                  <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wider">
                    Next Allowed
                  </span>
                )}
              </div>
              <h4 className="text-xs font-bold text-slate-900">{stage.label}</h4>
              <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{stage.description}</p>
            </div>
          );
        })}
      </div>

      {/* Error Alert */}
      {errorMsg && (
        <div className="mb-4 flex items-center gap-2 rounded-lg bg-rose-50 p-3 text-xs text-rose-700 border border-rose-200">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Available Transition Actions */}
      <div className="flex flex-wrap items-center justify-between pt-4 border-t border-slate-100 gap-4">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-slate-400" />
          <span className="text-xs text-slate-600">
            Current Stage: <strong className="text-slate-900">{WORKFLOW_STAGES[currentIndex]?.label}</strong>
          </span>
        </div>

        <div className="flex items-center gap-2">
          {availableNextStates.length === 0 ? (
            <span className="text-xs text-slate-400 italic">No further transitions available (Terminal).</span>
          ) : (
            availableNextStates.map((nextState) => {
              const label = WORKFLOW_STAGES.find((s) => s.id === nextState)?.label || nextState;
              const isCompletion = nextState === "COMPLETED";

              return (
                <Button
                  key={nextState}
                  variant={isCompletion ? "primary" : "outline"}
                  size="sm"
                  isLoading={isUpdating}
                  onClick={() => handleTransition(nextState)}
                  className={isCompletion ? "bg-emerald-600 hover:bg-emerald-700 focus-visible:ring-emerald-500" : ""}
                >
                  <span>Move to {label}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
