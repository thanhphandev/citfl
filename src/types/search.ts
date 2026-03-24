/**
 * Search Types - Types for global search functionality
 */

import type { ComponentType } from 'react';

// ============================================================================
// SEARCH TYPES
// ============================================================================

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
  icon: ComponentType<{ className?: string }>;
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
