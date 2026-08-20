"use client";

import React, { useState } from "react";
import { Plus, CheckSquare, Square, Clock, AlertCircle, Calendar, User as UserIcon } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { formatShortDate, getPriorityBadge, getWorkItemStatusBadge } from "@/lib/utils";
import { ApplicationPriority, SessionUser, WorkItemStatus } from "@/lib/types";

interface WorkItem {
  id: string;
  title: string;
  description?: string | null;
  status: "TODO" | "IN_PROGRESS" | "COMPLETED";
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  dueDate?: string | null;
  assignedUser?: { id: string; name: string } | null;
  createdAt: string;
  completedAt?: string | null;
}

interface WorkItemsListProps {
  applicationId: string;
  workItems: WorkItem[];
  user: SessionUser;
  onRefresh: () => void;
}

export function WorkItemsList({
  applicationId,
  workItems,
  user,
  onRefresh,
}: WorkItemsListProps) {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<ApplicationPriority>("MEDIUM");
  const [dueDate, setDueDate] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleToggleStatus = async (item: WorkItem) => {
    try {
      const nextStatus: WorkItemStatus =
        item.status === "COMPLETED" ? "TODO" : item.status === "TODO" ? "IN_PROGRESS" : "COMPLETED";

      const res = await fetch(`/api/work-items/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.error?.message || "Failed to update item");
      }

      onRefresh();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/applications/${applicationId}/work-items`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description: description || undefined,
          priority,
          dueDate: dueDate || undefined,
          assignedUserId: user.id,
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error?.message || "Failed to add work item");
      }

      setTitle("");
      setDescription("");
      setDueDate("");
      setIsAddOpen(false);
      onRefresh();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const completedCount = workItems.filter((w) => w.status === "COMPLETED").length;
  const progressPct = workItems.length > 0 ? Math.round((completedCount / workItems.length) * 100) : 0;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Application Work Items</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {completedCount} of {workItems.length} tasks completed ({progressPct}%)
          </p>
        </div>
        <Button size="sm" onClick={() => setIsAddOpen(true)}>
          <Plus className="h-4 w-4 mr-1" />
          <span>Add Work Item</span>
        </Button>
      </div>

      {/* Progress Bar */}
      {workItems.length > 0 && (
        <div className="w-full bg-slate-100 rounded-full h-1.5 mb-5 overflow-hidden">
          <div
            className="bg-indigo-600 h-1.5 rounded-full transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      )}

      {/* Tasks List */}
      {workItems.length === 0 ? (
        <div className="text-center py-8 text-slate-400 text-xs">
          No work items added yet. Click &quot;Add Work Item&quot; to create the first piece of work.
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {workItems.map((item) => {
            const isCompleted = item.status === "COMPLETED";
            const priorityBadge = getPriorityBadge(item.priority);
            const statusBadge = getWorkItemStatusBadge(item.status);

            return (
              <div
                key={item.id}
                className="py-3.5 flex items-start justify-between gap-4 group hover:bg-slate-50/50 px-2 rounded-lg transition-colors"
              >
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <button
                    onClick={() => handleToggleStatus(item)}
                    className="mt-0.5 text-slate-400 hover:text-indigo-600 transition-colors shrink-0"
                  >
                    {isCompleted ? (
                      <CheckSquare className="h-5 w-5 text-emerald-600" />
                    ) : (
                      <Square className="h-5 w-5" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <h4
                      className={`text-xs font-semibold ${
                        isCompleted ? "line-through text-slate-400" : "text-slate-900"
                      }`}
                    >
                      {item.title}
                    </h4>
                    {item.description && (
                      <p className="text-[11px] text-slate-500 mt-0.5">{item.description}</p>
                    )}
                    <div className="flex flex-wrap items-center gap-3 mt-2 text-[11px] text-slate-500">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${priorityBadge.bg}`}>
                        {priorityBadge.label}
                      </span>
                      {item.assignedUser && (
                        <span className="flex items-center gap-1">
                          <UserIcon className="h-3 w-3 text-slate-400" />
                          <span>{item.assignedUser.name}</span>
                        </span>
                      )}
                      {item.dueDate && (
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3 text-slate-400" />
                          <span>Due: {formatShortDate(item.dueDate)}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleToggleStatus(item)}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition-all ${statusBadge.bg}`}
                >
                  {statusBadge.label}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Modal */}
      <Modal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title="Add Work Item"
        description="Create an actionable piece of work for this application."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          {errorMsg && (
            <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700">
              {errorMsg}
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Verify income tax returns"
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detailed instructions or context..."
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as ApplicationPriority)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-hidden bg-white"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsAddOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" size="sm" isLoading={isSubmitting}>
              Create Work Item
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
