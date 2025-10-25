"use client"

import { hasPermission } from "@/lib/permissions"
import type { UserRole } from "@/models/User"
import type { User } from "@/lib/auth"
import { useSession } from "@/lib/auth-client"

/**
 * Hook để kiểm tra quyền của user hiện tại
 */
export function usePermissions() {
  const { data: user } = useSession();
  const userRole = ((user?.user as User)?.role as UserRole) || "staff"

  return {
    role: userRole,
    hasPermission: (
      resource: string,
      action: "create" | "read" | "update" | "delete" | "manage"
    ) => hasPermission(userRole, resource, action),
    
    // Shortcuts
    canManageUsers: () => hasPermission(userRole, "users", "manage"),
    canManageKPI: () => hasPermission(userRole, "kpi", "manage"),
    canManageDepartments: () => hasPermission(userRole, "departments", "manage"),
    canViewReports: () => hasPermission(userRole, "reports", "read"),
    canManageSettings: () => hasPermission(userRole, "settings", "manage"),
    
    // Role checks
    isAdmin: () => userRole === "admin",
    isManager: () => userRole === "manager",
    isStaff: () => userRole === "staff",
  }
}
