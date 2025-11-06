"use client";

import {
  LayoutDashboard,
  Target,
  ClipboardEdit,
  BookMarked,
  BarChart3,
  Users,
  Building2,
  Settings,
  PlugIcon,
} from "lucide-react";
import { usePathname } from "next/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import Link from "next/link";
import { UserProfile } from "./user-profile";
import Image from "next/image";
import { useSession } from "@/lib/auth/auth-client";

type NavItem = {
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  roles?: Array<"staff" | "manager" | "admin">; // allowed roles (omit = all)
};

type NavSection = {
  label: string;
  items: NavItem[];
};

const navSections: NavSection[] = [
  {
    label: "Chung",
    items: [
      { href: "/dashboard", icon: LayoutDashboard, label: "Tổng quan" },
      { href: "/my-kpi", icon: Target, label: "KPI của tôi" },
      { href: "/reports", icon: BarChart3, label: "Báo cáo" },
    ],
  },
  {
    label: "Quản lý",
    items: [
      { href: "/manage/kpi", icon: ClipboardEdit, label: "Quản lý KPI", roles: ["manager", "admin"] },
      { href: "/manage/users", icon: Users, label: "Quản lý Nhân viên", roles: ["admin"] },
      { href: "/manage/departments", icon: Building2, label: "Quản lý Phòng ban", roles: ["manager", "admin"] },
      { href: "/manage/catalog", icon: BookMarked, label: "Thư viện KPI", roles: ["admin"] },
    ],
  },
  {
    label: "Cài đặt",
    items: [
      { href: "/settings/common", icon: Settings, label: "Thiết lập hệ thống", roles: ["admin"] },
      { href: "/settings/integrates", icon: PlugIcon, label: "Tích hợp bên thứ ba", roles: ["admin"] },
    ],
  },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const currentRole = (session?.user as { role?: "staff" | "manager" | "admin" } | undefined)?.role || "staff";

  const filterByRole = (items: NavItem[]) =>
    items.filter((item) => !item.roles || item.roles.includes(currentRole));

  return (
    <Sidebar>
      <SidebarHeader className="border-b px-4 py-6">
        <div className="flex items-center gap-3">
          <Image src="/logo.png" alt="Logo" width={60} height={60} className="rounded-md" />
          <div className="flex flex-col">
            <span className="text-base leading-none font-semibold">Hệ thống quản lý KPI</span>
            <span className="text-muted-foreground mt-1 text-xs">CITFL Management</span>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="grow px-2 py-4">
        {navSections.map((section) => {
          const items = filterByRole(section.items);
          if (items.length === 0) return null;
          return (
            <SidebarGroup key={section.label}>
              <SidebarGroupLabel className="text-muted-foreground px-2 text-xs font-semibold tracking-wider uppercase">
                {section.label}
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {items.map((item) => (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton asChild isActive={pathname === item.href} className="h-10">
                        <Link
                          href={item.href}
                          className="flex items-center gap-3 rounded-lg px-3 transition-colors"
                        >
                          <item.icon className="size-4 shrink-0" />
                          <span className="text-sm font-medium">{item.label}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          );
        })}
      </SidebarContent>

      <SidebarFooter className="mt-auto border-t p-4">
        <UserProfile />
      </SidebarFooter>
    </Sidebar>
  );
}
