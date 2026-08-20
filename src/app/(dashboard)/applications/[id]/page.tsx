"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  UserCheck,
  Edit,
  Shield,
  Clock,
  Mail,
  Phone,
  MapPin,
  Building,
  AlertCircle,
  FileCheck,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import { WorkflowStepper } from "@/components/applications/WorkflowStepper";
import { WorkItemsList } from "@/components/applications/WorkItemsList";
import { ActivityTimeline } from "@/components/applications/ActivityTimeline";
import { SyncStatusCard } from "@/components/applications/SyncStatusCard";
import { AssignModal } from "@/components/applications/AssignModal";
import { EditAppModal } from "@/components/applications/EditAppModal";
import {
  getStatusBadge,
  getPriorityBadge,
  formatDate,
  formatApplicationType,
} from "@/lib/utils";
import { SessionUser } from "@/lib/types";

export default function ApplicationDetailPage() {
  const params = useParams();
  const appId = params.id as string;

  const [application, setApplication] = useState<any>(null);
  const [currentUser, setCurrentUser] = useState<SessionUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Modals state
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const [appRes, userRes] = await Promise.all([
        fetch(`/api/applications/${appId}`),
        fetch("/api/auth/me"),
      ]);

      const [appJson, userJson] = await Promise.all([
        appRes.json(),
        userRes.json(),
      ]);

      if (!appRes.ok) {
        throw new Error(appJson.error?.message || "Failed to load application");
      }

      if (userJson.success) {
        setCurrentUser(userJson.data);
      }

      setApplication(appJson.data);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [appId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (isLoading) {
    return <LoadingSpinner size="lg" />;
  }

  if (errorMsg || !application || !currentUser) {
    return (
      <div className="max-w-2xl mx-auto text-center py-16">
        <div className="h-12 w-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="h-6 w-6" />
        </div>
        <h2 className="text-lg font-bold text-slate-900">Unable to access application</h2>
        <p className="text-xs text-slate-500 mt-1">{errorMsg || "Application not found or unauthorized."}</p>
        <Link href="/applications" className="inline-block mt-6">
          <Button size="sm" variant="outline">
            Return to Applications List
          </Button>
        </Link>
      </div>
    );
  }

  const statusBadge = getStatusBadge(application.status);
  const priorityBadge = getPriorityBadge(application.priority);
  const isCompleted = application.status === "COMPLETED";

  // Permission flags
  const canAssign = currentUser.role === "ADMIN" || currentUser.role === "MANAGER";
  const canEdit =
    currentUser.role === "ADMIN" ||
    (currentUser.role === "MANAGER" && (!application.teamId || currentUser.teamId === application.teamId)) ||
    (currentUser.role === "EXECUTIVE" && application.assignedUserId === currentUser.id);

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <Link
          href="/applications"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Applications</span>
        </Link>

        <div className="flex items-center gap-2">
          {canEdit && (
            <Button size="sm" variant="outline" onClick={() => setIsEditOpen(true)}>
              <Edit className="h-3.5 w-3.5 mr-1" />
              <span>Edit Details</span>
            </Button>
          )}

          {canAssign && (
            <Button size="sm" variant="outline" onClick={() => setIsAssignOpen(true)}>
              <UserCheck className="h-3.5 w-3.5 mr-1" />
              <span>{application.assignedUser ? "Reassign Case" : "Assign Case"}</span>
            </Button>
          )}

          <Button size="sm" variant="ghost" onClick={fetchData} title="Refresh Latest State">
            <RefreshCw className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Main App Header Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-md bg-slate-900 text-white shadow-2xs">
                {application.id}
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border ${statusBadge.bg}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${statusBadge.dot}`} />
                {statusBadge.label}
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${priorityBadge.bg}`}>
                Priority: {priorityBadge.label}
              </span>
              <span
                title="Optimistic Concurrency Control Lock Version"
                className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200 text-[10px] font-mono font-semibold"
              >
                Lock Ver: v{application.version}
              </span>
            </div>

            <h1 className="text-xl font-bold text-slate-900 mt-1">{application.title}</h1>
            <p className="text-xs font-medium text-indigo-600 mt-0.5">
              Category: {formatApplicationType(application.type)}
            </p>
            <p className="text-xs text-slate-600 mt-3 max-w-3xl leading-relaxed">
              {application.description}
            </p>
          </div>

          {/* Responsibility Summary Badge */}
          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 shrink-0 min-w-[240px]">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Assigned Responsibility
            </span>
            <div className="mt-2 flex items-center gap-3">
              <div className="h-9 w-9 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-xs">
                {application.assignedUser
                  ? application.assignedUser.name.slice(0, 2).toUpperCase()
                  : "?"}
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">
                  {application.assignedUser ? application.assignedUser.name : "Unassigned"}
                </p>
                <p className="text-[11px] text-slate-500">
                  {application.team ? application.team.name : "No Team Assigned"}
                </p>
              </div>
            </div>
            <div className="mt-3 pt-3 border-t border-slate-200 text-[11px] text-slate-500 space-y-1">
              <div>Created: {formatDate(application.createdAt)}</div>
              {application.completedAt && (
                <div className="text-emerald-700 font-medium">
                  Completed: {formatDate(application.completedAt)}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Customer Quick Overview Row */}
        <div className="pt-4 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-6">
            <Link
              href={`/customers/${application.customer.id}`}
              className="font-bold text-indigo-600 hover:text-indigo-800 hover:underline flex items-center gap-1.5"
            >
              <Building className="h-3.5 w-3.5" />
              <span>
                Customer: {application.customer.firstName} {application.customer.lastName}
                {application.customer.company ? ` (${application.customer.company})` : ""}
              </span>
            </Link>
            <span className="flex items-center gap-1 text-slate-600">
              <Mail className="h-3.5 w-3.5 text-slate-400" />
              <span>{application.customer.email}</span>
            </span>
            <span className="flex items-center gap-1 text-slate-600">
              <Phone className="h-3.5 w-3.5 text-slate-400" />
              <span>{application.customer.phone}</span>
            </span>
          </div>

          <Link
            href={`/customers/${application.customer.id}`}
            className="text-[11px] font-semibold text-slate-500 hover:text-slate-900"
          >
            View Customer History ?
          </Link>
        </div>
      </div>

      {/* 1. Workflow Stepper & State Machine Controller */}
      <WorkflowStepper
        applicationId={application.id}
        currentStatus={application.status}
        user={currentUser}
        onStatusChange={fetchData}
      />

      {/* 2. Work Items Management */}
      <WorkItemsList
        applicationId={application.id}
        workItems={application.workItems}
        user={currentUser}
        onRefresh={fetchData}
      />

      {/* 3. External System Synchronization Card */}
      <SyncStatusCard
        applicationId={application.id}
        isCompleted={isCompleted}
        syncRecords={application.syncRecords || []}
        user={currentUser}
        onRefresh={fetchData}
      />

      {/* 4. Immutable Activity History / Audit Trail */}
      <ActivityTimeline activities={application.activities || []} />

      {/* Modals */}
      {isAssignOpen && (
        <AssignModal
          isOpen={isAssignOpen}
          onClose={() => setIsAssignOpen(false)}
          applicationId={application.id}
          currentAssignedUserId={application.assignedUserId}
          user={currentUser}
          onSuccess={fetchData}
        />
      )}

      {isEditOpen && (
        <EditAppModal
          isOpen={isEditOpen}
          onClose={() => setIsEditOpen(false)}
          application={application}
          onSuccess={fetchData}
        />
      )}
    </div>
  );
}
