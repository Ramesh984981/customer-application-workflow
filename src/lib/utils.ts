import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { ApplicationPriority, ApplicationStatus, WorkItemStatus, SyncStatus } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date | null | undefined): string {
  if (!date) return "â€”";
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function formatShortDate(date: string | Date | null | undefined): string {
  if (!date) return "â€”";
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(d);
}

export function getStatusBadge(status: ApplicationStatus | string) {
  switch (status) {
    case "NEW":
      return {
        label: "New",
        bg: "bg-blue-50 text-blue-700 border-blue-200",
        dot: "bg-blue-500",
      };
    case "WAITING_FOR_INFORMATION":
      return {
        label: "Waiting Info",
        bg: "bg-amber-50 text-amber-700 border-amber-200",
        dot: "bg-amber-500",
      };
    case "IN_PROGRESS":
      return {
        label: "In Progress",
        bg: "bg-indigo-50 text-indigo-700 border-indigo-200",
        dot: "bg-indigo-500",
      };
    case "UNDER_REVIEW":
      return {
        label: "Under Review",
        bg: "bg-purple-50 text-purple-700 border-purple-200",
        dot: "bg-purple-500",
      };
    case "COMPLETED":
      return {
        label: "Completed",
        bg: "bg-emerald-50 text-emerald-700 border-emerald-200",
        dot: "bg-emerald-500",
      };
    default:
      return {
        label: status,
        bg: "bg-slate-50 text-slate-700 border-slate-200",
        dot: "bg-slate-500",
      };
  }
}

export function getPriorityBadge(priority: ApplicationPriority | string) {
  switch (priority) {
    case "LOW":
      return {
        label: "Low",
        bg: "bg-slate-100 text-slate-700 border-slate-200",
        color: "text-slate-500",
      };
    case "MEDIUM":
      return {
        label: "Medium",
        bg: "bg-blue-100 text-blue-700 border-blue-200",
        color: "text-blue-500",
      };
    case "HIGH":
      return {
        label: "High",
        bg: "bg-orange-100 text-orange-700 border-orange-200",
        color: "text-orange-500",
      };
    case "URGENT":
      return {
        label: "Urgent",
        bg: "bg-rose-100 text-rose-700 border-rose-200",
        color: "text-rose-500",
      };
    default:
      return {
        label: priority,
        bg: "bg-slate-100 text-slate-700 border-slate-200",
        color: "text-slate-500",
      };
  }
}

export function getWorkItemStatusBadge(status: WorkItemStatus | string) {
  switch (status) {
    case "TODO":
      return { label: "To Do", bg: "bg-slate-100 text-slate-700" };
    case "IN_PROGRESS":
      return { label: "In Progress", bg: "bg-indigo-100 text-indigo-700" };
    case "COMPLETED":
      return { label: "Done", bg: "bg-emerald-100 text-emerald-700" };
    default:
      return { label: status, bg: "bg-slate-100 text-slate-700" };
  }
}

export function getSyncStatusBadge(status: SyncStatus | string) {
  switch (status) {
    case "SYNCED":
      return {
        label: "Synced",
        bg: "bg-emerald-50 text-emerald-700 border-emerald-200",
        iconColor: "text-emerald-600",
      };
    case "FAILED":
      return {
        label: "Sync Failed",
        bg: "bg-rose-50 text-rose-700 border-rose-200",
        iconColor: "text-rose-600",
      };
    case "PENDING":
      return {
        label: "Pending Sync",
        bg: "bg-amber-50 text-amber-700 border-amber-200",
        iconColor: "text-amber-600",
      };
    default:
      return {
        label: status,
        bg: "bg-slate-50 text-slate-700 border-slate-200",
        iconColor: "text-slate-600",
      };
  }
}

export function formatApplicationType(type: string): string {
  switch (type) {
    case "VISA_PROCESSING":
      return "Visa Processing";
    case "LOAN_APPLICATION":
      return "Loan Application";
    case "ENTERPRISE_ONBOARDING":
      return "Enterprise Onboarding";
    case "KYC_VERIFICATION":
      return "KYC Verification";
    default:
      return type.replace(/_/g, " ");
  }
}
