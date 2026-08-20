import React from "react";
import {
  FileText,
  UserCheck,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  Clock,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { formatDate } from "@/lib/utils";

interface Activity {
  id: string;
  action: string;
  fieldChanged?: string | null;
  oldValue?: string | null;
  newValue?: string | null;
  notes?: string | null;
  createdAt: string;
  user?: {
    name: string;
    role: string;
  } | null;
}

export function ActivityTimeline({ activities }: { activities: Activity[] }) {
  const getActionIcon = (action: string) => {
    switch (action) {
      case "APPLICATION_CREATED":
        return <FileText className="h-4 w-4 text-indigo-600" />;
      case "APPLICATION_ASSIGNED":
      case "APPLICATION_REASSIGNED":
        return <UserCheck className="h-4 w-4 text-blue-600" />;
      case "STATUS_CHANGED":
        return <RotateCcw className="h-4 w-4 text-purple-600" />;
      case "WORK_ITEM_COMPLETED":
      case "EXTERNAL_SYNC_SUCCESS":
      case "EXTERNAL_SYNC_RETRY_SUCCESS":
        return <CheckCircle2 className="h-4 w-4 text-emerald-600" />;
      case "EXTERNAL_SYNC_FAILED":
      case "EXTERNAL_SYNC_RETRY_FAILED":
        return <AlertCircle className="h-4 w-4 text-rose-600" />;
      default:
        return <Sparkles className="h-4 w-4 text-slate-500" />;
    }
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="pb-4 border-b border-slate-100 mb-6">
        <h3 className="text-sm font-bold text-slate-900">Activity History & Audit Timeline</h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Immutable chronologically ordered record of all operational actions and state shifts.
        </p>
      </div>

      {activities.length === 0 ? (
        <div className="text-center py-6 text-slate-400 text-xs">No activity recorded yet.</div>
      ) : (
        <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
          {activities.map((act) => (
            <div key={act.id} className="relative group">
              {/* Dot Icon */}
              <div className="absolute -left-6 top-0.5 h-6 w-6 rounded-full bg-white border border-slate-300 flex items-center justify-center shadow-xs">
                {getActionIcon(act.action)}
              </div>

              <div className="bg-slate-50/70 border border-slate-100 rounded-xl p-3.5 hover:bg-slate-100/70 transition-colors">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-900">
                      {act.action.replace(/_/g, " ")}
                    </span>
                    {act.user && (
                      <span className="text-[11px] text-slate-500 font-medium">
                        by <strong className="text-slate-700">{act.user.name}</strong> ({act.user.role})
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {formatDate(act.createdAt)}
                  </span>
                </div>

                {act.notes && (
                  <p className="text-xs text-slate-600 mt-1.5">{act.notes}</p>
                )}

                {act.oldValue && act.newValue && (
                  <div className="mt-2 inline-flex items-center gap-2 text-[11px] bg-white px-2.5 py-1 rounded-md border border-slate-200 text-slate-700">
                    <span className="line-through text-slate-400">{act.oldValue}</span>
                    <ArrowRight className="h-3 w-3 text-slate-400" />
                    <span className="font-bold text-indigo-700">{act.newValue}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
