"use client";

import React, { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { ApplicationPriority } from "@/lib/types";
import { AlertCircle, RefreshCw } from "lucide-react";

interface EditAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  application: {
    id: string;
    title: string;
    type: string;
    description: string;
    priority: string;
    version: number;
  };
  onSuccess: () => void;
}

export function EditAppModal({
  isOpen,
  onClose,
  application,
  onSuccess,
}: EditAppModalProps) {
  const [title, setTitle] = useState(application.title);
  const [type, setType] = useState(application.type);
  const [description, setDescription] = useState(application.description);
  const [priority, setPriority] = useState<ApplicationPriority>(
    application.priority as ApplicationPriority
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [conflictError, setConflictError] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);
    setConflictError(false);

    try {
      const res = await fetch(`/api/applications/${application.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          type,
          description,
          priority,
          version: application.version, // Required for optimistic locking
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        if (res.status === 409 || json.error?.code === "CONCURRENCY_CONFLICT") {
          setConflictError(true);
          throw new Error(
            "Conflict Detected: Another user has modified this application while you were editing. Please refresh to fetch the latest state."
          );
        }
        throw new Error(json.error?.message || "Failed to update application");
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
      title="Edit Application Information"
      description={`Editing ${application.id} (Version ${application.version}) with Optimistic Locking protection.`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMsg && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 flex items-start gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
            <div>
              <span>{errorMsg}</span>
              {conflictError && (
                <div className="mt-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      onSuccess();
                      onClose();
                    }}
                  >
                    <RefreshCw className="h-3 w-3 mr-1" />
                    Reload Latest Version
                  </Button>
                </div>
              )}
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Application Title *
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Application Type *
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-hidden bg-white"
            >
              <option value="VISA_PROCESSING">Visa Processing</option>
              <option value="LOAN_APPLICATION">Loan Application</option>
              <option value="ENTERPRISE_ONBOARDING">Enterprise Onboarding</option>
              <option value="KYC_VERIFICATION">KYC Verification</option>
            </select>
          </div>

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
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Description *
          </label>
          <textarea
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-hidden"
          />
        </div>

        <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" size="sm" isLoading={isSubmitting}>
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
}
