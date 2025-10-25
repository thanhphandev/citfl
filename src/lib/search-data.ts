import {
  LayoutDashboard,
  Target,
  BarChart3,
  ClipboardEdit,
  Users,
  Building2,
  BookMarked,
  Settings,
  Smile,
  FileText,
  Clock,
  TrendingUp,
  PlugIcon,
} from "lucide-react";
import type { SearchResult } from "@/types/search";

// Mock data - Thay thế bằng data thực từ API trong production
export const mockSearchResults: SearchResult[] = [
  // Navigation - Điều hướng
  {
    id: "nav-dashboard",
    title: "Tổng quan",
    description: "Xem tổng quan hệ thống KPI",
    icon: LayoutDashboard,
    href: "/dashboard",
    category: "Điều hướng",
    keywords: ["dashboard", "home", "overview", "tong quan"],
  },
  {
    id: "nav-my-kpi",
    title: "KPI của tôi",
    description: "Quản lý KPI cá nhân",
    icon: Target,
    href: "/my-kpi",
    category: "Điều hướng",
    keywords: ["kpi", "personal", "my", "ca nhan"],
  },
  {
    id: "nav-reports",
    title: "Báo cáo",
    description: "Xem các báo cáo chi tiết",
    icon: BarChart3,
    href: "/reports",
    category: "Điều hướng",
    keywords: ["reports", "analytics", "bao cao"],
  },
  {
    id: "nav-manage-kpi",
    title: "Quản lý KPI",
    description: "Quản lý tất cả KPI trong hệ thống",
    icon: ClipboardEdit,
    href: "/manage/kpi",
    category: "Điều hướng",
    keywords: ["manage", "kpi", "admin", "quan ly"],
  },
  {
    id: "nav-manage-users",
    title: "Quản lý Nhân viên",
    description: "Quản lý người dùng và nhân viên",
    icon: Users,
    href: "/manage/users",
    category: "Điều hướng",
    keywords: ["users", "employees", "team", "nhan vien"],
  },
  {
    id: "nav-manage-departments",
    title: "Quản lý Phòng ban",
    description: "Quản lý các phòng ban",
    icon: Building2,
    href: "/manage/departments",
    category: "Điều hướng",
    keywords: ["departments", "teams", "organization", "phong ban"],
  },
  {
    id: "nav-catalog",
    title: "Thư viện KPI",
    description: "Kho lưu trữ mẫu KPI",
    icon: BookMarked,
    href: "/manage/catalog",
    category: "Điều hướng",
    keywords: ["catalog", "library", "templates", "thu vien"],
  },
  {
    id: "nav-settings",
    title: "Thiết lập hệ thống",
    description: "Cấu hình hệ thống",
    icon: Settings,
    href: "/settings/common",
    category: "Điều hướng",
    keywords: ["settings", "config", "system", "cai dat"],
  },
  {
    id: "nav-integrations",
    title: "Tích hợp bên thứ ba",
    description: "Quản lý tích hợp với các dịch vụ khác",
    icon: PlugIcon,
    href: "/settings/integrates",
    category: "Điều hướng",
    keywords: ["integration", "api", "connect", "tich hop"],
  },

  // KPIs - Các KPI mẫu
  {
    id: "kpi-sales-q1",
    title: "Doanh số Q1 2024",
    description: "KPI Doanh thu",
    icon: TrendingUp,
    href: "/my-kpi/sales-q1",
    category: "KPI",
    keywords: ["sales", "revenue", "q1", "doanh so"],
    badge: {
      text: "85%",
      variant: "success",
    },
  },
  {
    id: "kpi-customer-satisfaction",
    title: "Chỉ số hài lòng khách hàng",
    description: "KPI Chất lượng dịch vụ",
    icon: Smile,
    href: "/my-kpi/customer-satisfaction",
    category: "KPI",
    keywords: ["satisfaction", "customer", "feedback", "hai long"],
    badge: {
      text: "Đang thực hiện",
      variant: "warning",
    },
  },
  {
    id: "kpi-project-completion",
    title: "Tỷ lệ hoàn thành dự án",
    description: "KPI Quản lý dự án",
    icon: Target,
    href: "/my-kpi/project-completion",
    category: "KPI",
    keywords: ["project", "completion", "du an"],
    badge: {
      text: "92%",
      variant: "success",
    },
  },

  // Documents - Tài liệu
  {
    id: "doc-kpi-guide",
    title: "Hướng dẫn thiết lập KPI",
    description: "Tài liệu hướng dẫn chi tiết",
    icon: FileText,
    href: "/documents/kpi-guide",
    category: "Tài liệu",
    keywords: ["guide", "documentation", "help", "huong dan"],
  },
  {
    id: "doc-user-manual",
    title: "Sổ tay người dùng",
    description: "Hướng dẫn sử dụng hệ thống",
    icon: FileText,
    href: "/documents/user-manual",
    category: "Tài liệu",
    keywords: ["manual", "handbook", "so tay"],
  },

  // Recent - Gần đây
  {
    id: "recent-monthly-report",
    title: "Báo cáo tháng 12",
    description: "Xem gần đây • 2 giờ trước",
    icon: Clock,
    href: "/reports/monthly-december",
    category: "Gần đây",
    keywords: ["recent", "report", "december"],
  },
  {
    id: "recent-team-meeting",
    title: "Biên bản họp team",
    description: "Xem gần đây • Hôm qua",
    icon: Clock,
    href: "/documents/team-meeting",
    category: "Gần đây",
    keywords: ["recent", "meeting", "hop"],
  },
];

// Function to search results
export function searchInResults(
  query: string,
  results: SearchResult[] = mockSearchResults,
): SearchResult[] {
  if (!query.trim()) return results;

  const lowerQuery = query.toLowerCase();

  return results.filter((result) => {
    const titleMatch = result.title.toLowerCase().includes(lowerQuery);
    const descMatch = result.description?.toLowerCase().includes(lowerQuery);
    const keywordsMatch = result.keywords?.some((keyword) =>
      keyword.toLowerCase().includes(lowerQuery),
    );

    return titleMatch || descMatch || keywordsMatch;
  });
}

// Group results by category
export function groupSearchResults(results: SearchResult[]): Record<string, SearchResult[]> {
  const groups: Record<string, SearchResult[]> = {};

  results.forEach((result) => {
    if (!groups[result.category]) {
      groups[result.category] = [];
    }
    groups[result.category].push(result);
  });

  return groups;
}
