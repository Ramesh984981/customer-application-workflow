"use client";

import React, { useState, useEffect } from "react";
import { Shield, Users, User, Building, CheckCircle2, FileText, Layers } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

export default function UsersDirectoryPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [teams, setTeams] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/users")
      .then((res) => res.json())
      .then((json) => {
        if (json.success) {
          setUsers(json.data.users || []);
          setTeams(json.data.teams || []);
        }
      })
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) return <LoadingSpinner size="lg" />;

  const getRoleBadge = (role: string) => {
    switch (role) {
      case "ADMIN":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "MANAGER":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "EXECUTIVE":
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      default:
        return "bg-slate-100 text-slate-800 border-slate-200";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-900">User Directory &amp; Team Allocations</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Role definitions, team memberships, and active processing workloads.
        </p>
      </div>

      {/* Teams Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {teams.map((team) => {
          const teamMembers = users.filter((u) => u.teamId === team.id);
          return (
            <div key={team.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-start justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                    <Layers className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{team.name}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{team.description}</p>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold">
                  {teamMembers.length} member(s)
                </span>
              </div>

              <div className="mt-3 divide-y divide-slate-50">
                {teamMembers.map((m) => (
                  <div key={m.id} className="py-2 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="h-6 w-6 rounded-full bg-slate-200 text-slate-700 text-[10px] font-bold flex items-center justify-center">
                        {m.name.slice(0, 2).toUpperCase()}
                      </div>
                      <span className="font-medium text-slate-900">{m.name}</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getRoleBadge(m.role)}`}>
                      {m.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Full Users Directory Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h3 className="text-sm font-bold text-slate-900">All System Users</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Registered accounts with current workload and role permissions.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/80 border-b border-slate-100 text-slate-500 uppercase tracking-wider font-semibold text-[11px]">
              <tr>
                <th className="py-3 px-6">Name</th>
                <th className="py-3 px-6">Email</th>
                <th className="py-3 px-6">Role</th>
                <th className="py-3 px-6">Assigned Team</th>
                <th className="py-3 px-6">Assigned Applications</th>
                <th className="py-3 px-6">Active Work Items</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.slice(0,3).map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="py-3.5 px-6 font-semibold text-slate-900 flex items-center gap-2.5">
                    <div className="h-7 w-7 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center shadow-xs">
                      {u.name.slice(0, 2).toUpperCase()}
                    </div>
                    <span>{u.name}</span>
                  </td>
                  <td className="py-3.5 px-6 text-slate-600 font-mono text-[11px]">{u.email}</td>
                  <td className="py-3.5 px-6">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold border ${getRoleBadge(u.role)}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3.5 px-6 text-slate-700 font-medium">
                    {u.team ? u.team.name : <span className="text-slate-400 italic">Global (No Team)</span>}
                  </td>
                  <td className="py-3.5 px-6 font-bold text-slate-800">
                    {u._count?.assignedApplications || 0} application(s)
                  </td>
                  <td className="py-3.5 px-6 font-medium text-slate-600">
                    {u._count?.assignedWorkItems || 0} work item(s)
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
