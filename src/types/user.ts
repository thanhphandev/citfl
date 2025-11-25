import type { IUser } from "@/models/User";

/**
 * Base user type from database (unpopulated)
 */
export type UserBase = IUser;

/**
 * User with populated department reference
 */
export interface UserWithDepartment extends Omit<IUser, "departmentId"> {
  departmentId: {
    _id: string;
    name: string;
    code: string;
  } | null;
}

/**
 * Fully populated user for display
 */
export interface UserPopulated extends Omit<IUser, "departmentId"> {
  departmentId: {
    _id: string;
    name: string;
    code: string;
  } | null;
}

/**
 * User list item (minimal fields for dropdowns)
 */
export interface UserListItem {
  _id: string;
  name: string;
  email: string;
}

/**
 * Safe user data for client (without sensitive info)
 */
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
  createdAt: string;
  updatedAt: string;
}

/**
 * Form values for creating/updating user
 */
export interface UserFormValues {
  name: string;
  email: string;
  password?: string;
  departmentId?: string;
  role?: "staff" | "manager" | "admin";
  image?: string;
}

/**
 * Bulk import row from CSV/Excel
 */
export interface BulkImportRow {
  name: string;
  email: string;
  password?: string;
  departmentCode: string;
  role?: string;
}

/**
 * Bulk import result
 */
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

/**
 * CSV/Excel parsing result
 */
export interface ParsedFileResult {
  data: BulkImportRow[];
  errors: string[];
}
