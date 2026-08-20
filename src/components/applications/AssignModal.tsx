"use client";

import React, { useState, useEffect } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { SessionUser } from "@/lib/types";

interface AssignModalProps {
  isOpen: boolean;
  onClose: () => void;
  applicationId: string;
  currentAssignedUserId?: string | null;
  user: SessionUser;
  onSuccess: () => void;
}

export function AssignModal({
  isOpen,
  onClose,
  applicationId,
  currentAssignedUserId,
  user,
  onSuccess,
}: AssignModalProps) {
  const [users, setUsers] = useState<any[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string>(currentAssignedUserId || "");
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setIsLoading(true);
      fetch("/api/users")
        .then((res) => res.json())
        .then((json) => {
          if (json.success) {
            setUsers(json.data.users || []);
          }
        })
        .finally(() => setIsLoading(false));
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/applications/${applicationId}/assign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ assignedUserId: selectedUserId || null }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error?.message || "Failed to assign application");
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Assign / Reassign Application"
      description="Assign this application to a team member for processing."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMsg && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700">
            {errorMsg}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Select Assigned Responsible User
          </label>
          {isLoading ? (
            <div className="text-xs text-slate-400 py-2">Loading user directory...</div>
          ) : (
            <select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="w-full px-3 py-2.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-hidden bg-white"
            >
              <option value="">-- Unassigned --</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.role}) {u.team ? `[${u.team.name}]` : ""}
                </option>
              ))}
            </select>
          )}
          {user.role === "MANAGER" && (
            <p className="text-[11px] text-slate-500 mt-1">
              * Note: As a Manager, you can assign to members within your team scope.
            </p>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="sm" isLoading={isSubmitting}>
            Save Assignment
          </Button>
        </div>
      </form>
    </Modal>
  );
}
