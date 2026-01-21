/**
 * Department Types - DTOs for client-server communication
 * Following the DTO pattern as specified in AGENT.md
 */

import type { IDepartment } from "@/models/Department";

// Re-export UserListItem from user types to avoid duplication
export type { UserListItem } from "./user";

// ============================================================================
// BASE TYPES
// ============================================================================

/** Base department type from database (unpopulated) */
export type DepartmentBase = IDepartment;

// ============================================================================
// POPULATED TYPES (for API responses with joined data)
// ============================================================================

/** Department with populated parent reference */
export interface DepartmentWithParent extends Omit<IDepartment, "parentId"> {
  parentId: {
    _id: string;
    name: string;
  } | null;
}

/** Department with populated head reference */
export interface DepartmentWithHead extends Omit<IDepartment, "headId"> {
  headId: {
    _id: string;
    name: string;
    email: string;
  } | null;
}

/** Fully populated department for display */
export interface DepartmentPopulated
  extends Omit<IDepartment, "parentId" | "headId"> {
  parentId: {
    _id: string;
    name: string;
  } | null;
  headId: {
    _id: string;
    name: string;
    email: string;
  } | null;
}

// ============================================================================
// CLIENT-SAFE TYPES (DTOs sent to frontend)
// ============================================================================

/** Department list item for dropdowns - minimal fields */
export interface DepartmentListItem {
  _id: string;
  name: string;
  code: string;
}

/** Full department data safe for client */
export type DepartmentClientSafe = {
  _id: string;
  name: string;
  code: string;
  description?: string;
  parentId: string | null;
  parentName?: string;
  headId: string | null;
  headName?: string;
  createdAt: string;
  updatedAt: string;
};
