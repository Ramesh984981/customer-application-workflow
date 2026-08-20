"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { LogOut, UserCircle } from "lucide-react";
import { SessionUser } from "@/lib/types";

export function Header({ user }: { user: SessionUser }) {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "ADMIN":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "MANAGER":
        return "bg-blue-100 text-blue-800 border-blue-200";
      default:
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
    }
  };

  return (
    <header className="h-16 border-b border-slate-200 bg-white px-8 flex items-center justify-between shrink-0">
      <div className="flex items-center gap-3">
        <span
          className={`px-2.5 py-1 text-xs font-bold rounded-full border ${getRoleBadgeColor(
            user.role
          )}`}
        >
          {user.role} VIEW
        </span>
        {user.teamName && (
          <span className="text-xs text-slate-500 font-medium">
            Team: <strong className="text-slate-800">{user.teamName}</strong>
          </span>
        )}
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2 text-slate-600 text-xs">
          <UserCircle className="h-4 w-4 text-slate-400" />
          <span>{user.email}</span>
        </div>

        <div className="h-4 w-px bg-slate-200" />

        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition-colors"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </header>
  );
}
