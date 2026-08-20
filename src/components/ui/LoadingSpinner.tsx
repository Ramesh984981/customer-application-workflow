import React from "react";
import { cn } from "@/lib/utils";

export function LoadingSpinner({
  className,
  size = "md",
}: {
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const sizeStyles = {
    sm: "h-4 w-4 border-2",
    md: "h-8 w-8 border-3",
    lg: "h-12 w-12 border-4",
  };

  return (
    <div className="flex items-center justify-center py-8">
      <div
        className={cn(
          "animate-spin rounded-full border-slate-200 border-t-indigo-600",
          sizeStyles[size],
          className
        )}
      />
    </div>
  );
}
