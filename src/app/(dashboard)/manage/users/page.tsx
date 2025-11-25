import { Suspense } from "react";
import { redirect } from "next/navigation";
import { checkPermission } from "@/lib/auth-helper";
import { UserClient } from "./_components/user-client";
import { UserSkeleton } from "./_components/user-skeleton";

/**
 * Server-side user management page with permission checking
 * Only users with user:read permission can access this page
 */
export default async function UserManagementPage() {
  // Server-side permission check to prevent unauthorized access
  const permissionCheck = await checkPermission({ user: ["read"] });

  if (!permissionCheck.success) {
    // Redirect unauthorized users - no client-side UI is rendered for them
    redirect("/dashboard");
  }

  return (
    <div className="flex-1 space-y-4 p-8 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Quản lý người dùng</h2>
          <p className="text-muted-foreground">
            Quản lý danh sách người dùng trong hệ thống
          </p>
        </div>
      </div>
      <Suspense fallback={<UserSkeleton />}>
        <UserClient />
      </Suspense>
    </div>
  );
}