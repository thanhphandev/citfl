import { AppSidebar } from "@/components/shared/app-sidebar";
import Header from "@/components/shared/header";
import { SidebarProvider } from "@/components/ui/sidebar";
import { auth } from "@/lib/auth/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import React from "react";
import { ROLE_LABELS } from "@/constants/roles";
import type { User as AuthUser } from "@/lib/auth/auth";

/**
 * Dashboard layout with server-side authentication
 * Session must be verified before rendering any dashboard UI for security
 * 
 * Note: Session fetching here is necessary and will be cached by Next.js
 * for subsequent requests in the same render cycle
 */
const DashboardLayout = async ({ children }: { children: React.ReactNode }) => {
  // Must verify authentication before rendering any UI
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  
  if (!session?.user) {
    redirect("/login");
  }

  // Prepare user data on server side for security
  const authUser = session.user as AuthUser;
  const name = authUser.name || "User";
  const email = authUser.email || "";
  const userRole = authUser.role || "staff";
  const role = ROLE_LABELS[userRole as keyof typeof ROLE_LABELS] || userRole;
  const avatarUrl = authUser.image || undefined;
  const currentRole = (userRole as "staff" | "manager" | "admin") || "staff";

  return (
    <SidebarProvider>
      <div className="bg-background flex h-screen w-full">
        <AppSidebar
          user={authUser}
          name={name}
          email={email}
          role={role}
          avatarUrl={avatarUrl}
          currentRole={currentRole}
        />
        <div className="flex flex-1 flex-col overflow-hidden">
          <Header />
          <main className="bg-muted/30 flex-1 overflow-y-auto p-4 md:p-6 lg:p-8">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default DashboardLayout;
