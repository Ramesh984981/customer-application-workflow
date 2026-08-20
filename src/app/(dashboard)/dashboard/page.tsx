import React from "react";
import Link from "next/link";
import {
  FileText,
  Users,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  PlusCircle,
  TrendingUp,
  Sparkles,
} from "lucide-react";
import { getCurrentUser } from "@/server/auth/session";
import { ApplicationService } from "@/server/services/application.service";
import { prisma } from "@/server/db";
import { getPriorityBadge, getStatusBadge, formatShortDate, formatApplicationType } from "@/lib/utils";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  // Fetch applications list tailored to user scope
  const { applications, total } = await ApplicationService.list({ limit: 10 }, user);

  // Aggregated metrics
  const countNew = await prisma.application.count({
    where: {
      status: "NEW",
      ...(user.role === "EXECUTIVE" ? { assignedUserId: user.id } : {}),
      ...(user.role === "MANAGER" && user.teamId ? { teamId: user.teamId } : {}),
    },
  });

  const countInProgress = await prisma.application.count({
    where: {
      status: { in: ["IN_PROGRESS", "WAITING_FOR_INFORMATION"] },
      ...(user.role === "EXECUTIVE" ? { assignedUserId: user.id } : {}),
      ...(user.role === "MANAGER" && user.teamId ? { teamId: user.teamId } : {}),
    },
  });

  const countUnderReview = await prisma.application.count({
    where: {
      status: "UNDER_REVIEW",
      ...(user.role === "EXECUTIVE" ? { assignedUserId: user.id } : {}),
      ...(user.role === "MANAGER" && user.teamId ? { teamId: user.teamId } : {}),
    },
  });

  const countCompleted = await prisma.application.count({
    where: {
      status: "COMPLETED",
      ...(user.role === "EXECUTIVE" ? { assignedUserId: user.id } : {}),
      ...(user.role === "MANAGER" && user.teamId ? { teamId: user.teamId } : {}),
    },
  });

  const failedSyncCount = await prisma.syncRecord.count({
    where: { status: "FAILED" },
  });

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-indigo-900 via-indigo-800 to-purple-900 p-7 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-indigo-200 border border-white/15 text-xs font-semibold mb-3">
              <Sparkles className="h-3.5 w-3.5" />
              Role: {user.role} {user.teamName ? `â€¢ ${user.teamName}` : "â€¢ Global Scope"}
            </span>
            <h1 className="text-2xl font-bold tracking-tight">
              Welcome back, {user.name}
            </h1>
            <p className="text-sm text-indigo-200 mt-1 max-w-xl">
              {user.role === "ADMIN"
                ? "You have full administrative visibility and authority across all operational teams."
                : user.role === "MANAGER"
                ? `You are overseeing operations and allocations for ${user.teamName || "your team"}.`
                : "Here are the customer applications and work items currently assigned to you."}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/applications/new"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-indigo-900 hover:bg-indigo-50 font-semibold text-xs shadow-md transition-all"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Create Application</span>
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Total Applications
            </span>
            <div className="h-9 w-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <FileText className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">{total}</span>
            <span className="text-xs text-slate-500">active in scope</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Active Processing
            </span>
            <div className="h-9 w-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Clock className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-blue-600">{countInProgress}</span>
            <span className="text-xs text-slate-500">in progress / waiting</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Under Review
            </span>
            <div className="h-9 w-9 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-purple-600">{countUnderReview}</span>
            <span className="text-xs text-slate-500">awaiting sign-off</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Completed &amp; Closed
            </span>
            <div className="h-9 w-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-emerald-600">{countCompleted}</span>
            <span className="text-xs text-slate-500">successfully processed</span>
          </div>
        </div>
      </div>

      {/* Sync Health Alert if any failed syncs */}
      {failedSyncCount > 0 && (
        <div className="rounded-xl border border-rose-200 bg-rose-50/80 p-4 flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-rose-900">
                {failedSyncCount} External System Sync Failure(s) Detected
              </h4>
              <p className="text-xs text-rose-700 mt-0.5">
                Completed applications completed normally, but external clearing partner returned errors.
              </p>
            </div>
          </div>
          <Link
            href="/applications?status=COMPLETED"
            className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shadow-xs"
          >
            Review &amp; Retry
          </Link>
        </div>
      )}

      {/* Recent Applications Table Card */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Recent Applications</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Latest applications submitted and routed through workflow stages.
            </p>
          </div>
          <Link
            href="/applications"
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
          >
            <span>View all ({total})</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-100 text-slate-500 uppercase tracking-wider font-semibold text-[11px]">
              <tr>
                <th className="py-3 px-6">App ID</th>
                <th className="py-3 px-6">Customer</th>
                <th className="py-3 px-6">Title &amp; Type</th>
                <th className="py-3 px-6">Status</th>
                <th className="py-3 px-6">Priority</th>
                <th className="py-3 px-6">Assignee</th>
                <th className="py-3 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {applications.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No applications found in your scope.
                  </td>
                </tr>
              ) : (
                applications.map((app: any) => {
                  const statusBadge = getStatusBadge(app.status);
                  const priorityBadge = getPriorityBadge(app.priority);

                  return (
                    <tr key={app.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3.5 px-6 font-mono font-bold text-slate-800">
                        {app.id}
                      </td>
                      <td className="py-3.5 px-6">
                        <div className="font-semibold text-slate-900">
                          {app.customer?.firstName} {app.customer?.lastName}
                        </div>
                        <div className="text-[11px] text-slate-400">{app.customer?.email}</div>
                      </td>
                      <td className="py-3.5 px-6">
                        <div className="font-medium text-slate-900">{app.title}</div>
                        <div className="text-[11px] text-indigo-600 font-medium">
                          {formatApplicationType(app.type)}
                        </div>
                      </td>
                      <td className="py-3.5 px-6">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${statusBadge.bg}`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${statusBadge.dot}`} />
                          {statusBadge.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-6">
                        <span
                          className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${priorityBadge.bg}`}
                        >
                          {priorityBadge.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-slate-600">
                        {app.assignedUser ? (
                          <div>
                            <span className="font-medium text-slate-800">
                              {app.assignedUser.name}
                            </span>
                            {app.team && (
                              <span className="text-[10px] text-slate-400 block">
                                {app.team.name}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-400 italic">Unassigned</span>
                        )}
                      </td>
                      <td className="py-3.5 px-6 text-right">
                        <Link
                          href={`/applications/${app.id}`}
                          className="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-xs transition-colors"
                        >
                          Manage
                        </Link>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
