"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Search,
  Filter,
  Plus,
  ArrowUpDown,
  RotateCcw,
  CheckCircle,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  FileText,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import {
  getStatusBadge,
  getPriorityBadge,
  formatShortDate,
  formatApplicationType,
} from "@/lib/utils";

export default function ApplicationsListPage() {
  const [applications, setApplications] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);

  // Filters state
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");

  const fetchApplications = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());
      if (status) params.set("status", status);
      if (priority) params.set("priority", priority);
      params.set("page", page.toString());
      params.set("limit", "10");

      const res = await fetch(`/api/applications?${params.toString()}`);
      const json = await res.json();
      if (json.success) {
        setApplications(json.data || []);
        setTotal(json.meta?.total || 0);
        setTotalPages(json.meta?.totalPages || 1);
      }
    } catch (err) {
      console.error("Failed to fetch applications:", err);
    } finally {
      setIsLoading(false);
    }
  }, [search, status, priority, page]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleResetFilters = () => {
    setSearch("");
    setStatus("");
    setPriority("");
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Application Management</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Search, triage, assign, and track processing progress across applications.
          </p>
        </div>
        <Link
          href="/applications/new"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-xs transition-all"
        >
          <Plus className="h-4 w-4" />
          <span>New Application</span>
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          {/* Search Box */}
          <div className="sm:col-span-6 relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by ID (e.g. APP-2026-0001), Title, Customer Name or Email..."
              className="w-full pl-9 pr-4 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
            />
          </div>

          {/* Status Filter */}
          <div className="sm:col-span-3">
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-hidden bg-white"
            >
              <option value="">All Statuses</option>
              <option value="NEW">New</option>
              <option value="WAITING_FOR_INFORMATION">Waiting for Info</option>
              <option value="IN_PROGRESS">In Progress</option>
              <option value="UNDER_REVIEW">Under Review</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>

          {/* Priority Filter */}
          <div className="sm:col-span-3 flex gap-2">
            <select
              value={priority}
              onChange={(e) => {
                setPriority(e.target.value);
                setPage(1);
              }}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-hidden bg-white"
            >
              <option value="">All Priorities</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="URGENT">Urgent</option>
            </select>

            {(search || status || priority) && (
              <button
                onClick={handleResetFilters}
                title="Reset Filters"
                className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Applications Table Card */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        {isLoading ? (
          <LoadingSpinner />
        ) : applications.length === 0 ? (
          <div className="p-12">
            <EmptyState
              title="No applications found"
              description="No applications match your active search filters or assigned scope."
              actionLabel={search || status || priority ? "Reset Filters" : "Create Application"}
              onAction={
                search || status || priority
                  ? handleResetFilters
                  : () => (window.location.href = "/applications/new")
              }
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/80 border-b border-slate-100 text-slate-500 uppercase tracking-wider font-semibold text-[11px]">
                  <tr>
                    <th className="py-3 px-6">App ID</th>
                    <th className="py-3 px-6">Customer</th>
                    <th className="py-3 px-6">Title &amp; Type</th>
                    <th className="py-3 px-6">Stage</th>
                    <th className="py-3 px-6">Priority</th>
                    <th className="py-3 px-6">Assignee &amp; Team</th>
                    <th className="py-3 px-6">Work Items</th>
                    <th className="py-3 px-6 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {applications.map((app) => {
                    const statusBadge = getStatusBadge(app.status);
                    const priorityBadge = getPriorityBadge(app.priority);
                    const latestSync = app.syncRecords?.[0];

                    return (
                      <tr key={app.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="py-3.5 px-6 font-mono font-bold text-slate-800">
                          <Link
                            href={`/applications/${app.id}`}
                            className="text-indigo-600 hover:text-indigo-800 hover:underline"
                          >
                            {app.id}
                          </Link>
                          {latestSync?.status === "FAILED" && (
                            <span
                              title="External Sync Failed - Retry Required"
                              className="ml-2 inline-flex items-center text-rose-600"
                            >
                              <AlertTriangle className="h-3.5 w-3.5" />
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-6">
                          <div className="font-semibold text-slate-900">
                            {app.customer?.firstName} {app.customer?.lastName}
                          </div>
                          <div className="text-[11px] text-slate-400">{app.customer?.email}</div>
                        </td>
                        <td className="py-3.5 px-6">
                          <div className="font-medium text-slate-900 max-w-xs truncate">
                            {app.title}
                          </div>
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
                        <td className="py-3.5 px-6">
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
                        <td className="py-3.5 px-6 text-slate-600 font-medium">
                          {app._count?.workItems || 0} task(s)
                        </td>
                        <td className="py-3.5 px-6 text-right">
                          <Link
                            href={`/applications/${app.id}`}
                            className="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-xs transition-colors"
                          >
                            View
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            <div className="px-6 py-3.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>
                Showing <strong>{applications.length}</strong> of <strong>{total}</strong> applications (Page {page} of {totalPages})
              </span>
              <div className="flex items-center gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="px-2.5 py-1.5 rounded-md border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none flex items-center gap-1 font-medium"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span>Previous</span>
                </button>
                <button
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="px-2.5 py-1.5 rounded-md border border-slate-200 hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none flex items-center gap-1 font-medium"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
