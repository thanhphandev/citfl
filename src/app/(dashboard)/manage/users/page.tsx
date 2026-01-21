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
    <Suspense fallback={<UserSkeleton />}>
      <UserClient />
    </Suspense>
  );
}