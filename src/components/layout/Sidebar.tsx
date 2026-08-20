"use client";

import React from "react";
import Link from "next/link";
import { GitBranch, Route, Waypoints, Workflow } from "lucide-react";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Users,
  ShieldCheck,
  PlusCircle,
  Sparkles,
} from "lucide-react";
import { SessionUser } from "@/lib/types";
import { cn } from "@/lib/utils";

export function Sidebar({ user }: { user: SessionUser }) {
  const pathname = usePathname();

  const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Applications", href: "/applications", icon: FileText },
    { name: "Customers", href: "/customers", icon: Users },
  ];

  if (user.role === "ADMIN" || user.role === "MANAGER") {
    navigation.push({ name: "Users & Teams", href: "/users", icon: ShieldCheck });
  }

  return (
    <aside className="w-64 border-r border-slate-200 bg-white flex flex-col shrink-0 h-full select-none">
      {/* Brand Header */}
      <div className="h-16 flex items-center px-6 border-b border-slate-100 gap-3">
        {/* <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-400 flex items-center justify-center text-white shadow-md shadow-indigo-100">
          <Sparkles className="h-5 w-5" />
        </div> */}
        <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-400 flex items-center justify-center text-white shadow-md shadow-indigo-100">
  <Waypoints className="h-5 w-5" />
</div>
        <div>
          <h1 className="text-sm font-bold text-slate-900 tracking-tight">
            WorkflowHub
          </h1>
          {/* <p className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">
            Ops & Case Mgmt
          </p> */}
        </div>
      </div>

      {/* Quick Action */}
      <div className="p-4">
        <Link
          href="/applications/new"
          className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-semibold shadow-xs shadow-indigo-200 transition-all"
        >
          <PlusCircle className="h-4 w-4" />
          <span>New Application</span>
        </Link>
      </div>

      {/* Nav Links */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        <p className="px-3 pt-2 pb-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
          Main Menu
        </p>
        {navigation.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all group",
                isActive
                  ? "bg-indigo-50 text-indigo-700 font-semibold"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              )}
            >
              <item.icon
                className={cn(
                  "h-4 w-4 transition-colors",
                  isActive
                    ? "text-indigo-600"
                    : "text-slate-400 group-hover:text-slate-600"
                )}
              />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* User Card */}
      <div className="p-4 border-t border-slate-100 bg-slate-50/50">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center shadow-xs">
            {user.name.slice(0, 2).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-slate-900 truncate">
              {user.name}
            </p>
            <p className="text-[11px] text-slate-500 truncate flex items-center gap-1">
              <span className="font-medium text-indigo-600">{user.role}</span>
              {user.teamName && <span>â€¢ {user.teamName}</span>}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
