"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Building,
  PlusCircle,
  FileText,
  Clock,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";
import {
  getStatusBadge,
  getPriorityBadge,
  formatDate,
  formatApplicationType,
} from "@/lib/utils";

export default function CustomerProfilePage() {
  const params = useParams();
  const customerId = params.id as string;

  const [customer, setCustomer] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchCustomer = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/customers/${customerId}`);
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error?.message || "Customer not found");
      }
      setCustomer(json.data);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [customerId]);

  useEffect(() => {
    fetchCustomer();
  }, [fetchCustomer]);

  if (isLoading) return <LoadingSpinner size="lg" />;
  if (errorMsg || !customer) {
    return (
      <div className="text-center py-16">
        <h2 className="text-lg font-bold text-slate-900">Customer not found</h2>
        <Link href="/customers" className="mt-4 inline-block">
          <Button size="sm">Back to Customers</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back button */}
      <div>
        <Link
          href="/customers"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Customers</span>
        </Link>
      </div>

      {/* Customer Profile Banner */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-indigo-600 text-white text-xl font-bold flex items-center justify-center shadow-md">
              {customer.firstName.slice(0, 1)}
              {customer.lastName.slice(0, 1)}
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">
                {customer.firstName} {customer.lastName}
              </h1>
              {customer.company && (
                <p className="text-xs font-semibold text-indigo-600 flex items-center gap-1 mt-0.5">
                  <Building className="h-3.5 w-3.5" />
                  <span>{customer.company}</span>
                </p>
              )}
              <p className="text-[11px] text-slate-400 mt-1">
                Customer ID: <code className="font-mono">{customer.id}</code> â€¢ Registered {formatDate(customer.createdAt)}
              </p>
            </div>
          </div>

          <Link
            href={`/applications/new`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-xs transition-all"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Create Application for Customer</span>
          </Link>
        </div>

        {/* Contact info grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 text-xs">
          <div className="flex items-center gap-2.5 text-slate-600">
            <Mail className="h-4 w-4 text-slate-400" />
            <span>{customer.email}</span>
          </div>
          <div className="flex items-center gap-2.5 text-slate-600">
            <Phone className="h-4 w-4 text-slate-400" />
            <span>{customer.phone}</span>
          </div>
          <div className="flex items-center gap-2.5 text-slate-600">
            <MapPin className="h-4 w-4 text-slate-400" />
            <span>{customer.address}</span>
          </div>
        </div>
      </div>

      {/* Associated Applications List Card */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Customer Applications ({customer.applications.length})
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              All applications submitted by or on behalf of this customer.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-100 text-slate-500 uppercase tracking-wider font-semibold text-[11px]">
              <tr>
                <th className="py-3 px-6">App ID</th>
                <th className="py-3 px-6">Title &amp; Type</th>
                <th className="py-3 px-6">Stage</th>
                <th className="py-3 px-6">Priority</th>
                <th className="py-3 px-6">Assignee</th>
                <th className="py-3 px-6">Work Items</th>
                <th className="py-3 px-6">Created Date</th>
                <th className="py-3 px-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {customer.applications.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400">
                    No applications created for this customer yet.
                  </td>
                </tr>
              ) : (
                customer.applications.map((app: any) => {
                  const statusBadge = getStatusBadge(app.status);
                  const priorityBadge = getPriorityBadge(app.priority);

                  return (
                    <tr key={app.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3.5 px-6 font-mono font-bold text-slate-800">
                        {app.id}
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
                          <span className="font-medium text-slate-800">
                            {app.assignedUser.name}
                          </span>
                        ) : (
                          <span className="text-slate-400 italic">Unassigned</span>
                        )}
                      </td>
                      <td className="py-3.5 px-6 font-medium text-slate-600">
                        {app._count?.workItems || 0} task(s)
                      </td>
                      <td className="py-3.5 px-6 text-slate-500">{formatDate(app.createdAt)}</td>
                      <td className="py-3.5 px-6 text-right">
                        <Link
                          href={`/applications/${app.id}`}
                          className="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-xs transition-colors"
                        >
                          Open Details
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
