// Export types for global search
export type SearchCategory =
  | "Điều hướng"
  | "KPI"
  | "Tài liệu"
  | "Gần đây"
  | "Nhân viên"
  | "Phòng ban"
  | "Báo cáo";

export type SearchResult = {
  id: string;
  title: string;
  description?: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
  category: SearchCategory;
  keywords?: string[];
  badge?: {
    text: string;
    variant: "default" | "success" | "warning" | "danger";
  };
};

export type SearchResultGroup = {
  category: SearchCategory;
  results: SearchResult[];
};
