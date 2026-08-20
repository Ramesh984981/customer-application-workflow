export type UserRole = "ADMIN" | "MANAGER" | "EXECUTIVE";

export type ApplicationStatus =
  | "NEW"
  | "WAITING_FOR_INFORMATION"
  | "IN_PROGRESS"
  | "UNDER_REVIEW"
  | "COMPLETED";

export type ApplicationPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export type WorkItemStatus = "TODO" | "IN_PROGRESS" | "COMPLETED";

export type SyncStatus = "PENDING" | "SYNCED" | "FAILED";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  teamId?: string | null;
  teamName?: string | null;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

export interface ApplicationFilters {
  search?: string;
  status?: string;
  priority?: string;
  assignedUserId?: string;
  teamId?: string;
  customerId?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  limit?: number;
}
