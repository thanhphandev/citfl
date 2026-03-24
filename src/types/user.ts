/**
 * User Types - DTOs for client-server communication
 * Following the DTO pattern as specified in AGENT.md
 */

import type { IUser } from "@/models/User";

// ============================================================================
// BASE TYPES
// ============================================================================

/** Base user type from database (unpopulated) */
export type UserBase = IUser;

// ============================================================================
// POPULATED TYPES (for API responses with joined data)
// ============================================================================

/** User with populated department reference */
export interface UserWithDepartment extends Omit<IUser, "departmentId"> {
  departmentId: {
    _id: string;
    name: string;
    code: string;
  } | null;
}

// ============================================================================
// CLIENT-SAFE TYPES (DTOs sent to frontend)
// ============================================================================

/** User list item for dropdowns - minimal fields */
export interface UserListItem {
  _id: string;
  name: string;
  email: string;
}

/** Full user data safe for client - no sensitive info like password */
export interface UserClientSafe {
  _id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string;
  departmentId: string | null;
  departmentName?: string;
  departmentCode?: string;
  role: string;
  banned: boolean;
  banReason?: string;
  banExpires?: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================================================
// BULK IMPORT TYPES
// ============================================================================

/** Single row from CSV/Excel import */
export interface BulkImportRow {
  name: string;
  email: string;
  password?: string;
  departmentCode: string;
  role?: string;
}

/** Result of bulk import operation */
export interface BulkImportResult {
  total: number;
  success: number;
  failed: number;
  errors: Array<{
    row: number;
    email: string;
    error: string;
  }>;
  created: UserClientSafe[];
}

/** CSV/Excel parsing result */
export interface ParsedFileResult {
  data: BulkImportRow[];
  errors: string[];
}
