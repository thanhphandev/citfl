import type { IDepartment } from "@/models/Department";
import type { IUser } from "@/models/User";

/**
 * Base department type from database (unpopulated)
 */
export type DepartmentBase = IDepartment;

/**
 * Department with populated parent reference
 */
export interface DepartmentWithParent extends Omit<IDepartment, "parentId"> {
  parentId: {
    _id: string;
    name: string;
  } | null;
}

/**
 * Department with populated head reference
 */
export interface DepartmentWithHead extends Omit<IDepartment, "headId"> {
  headId: {
    _id: string;
    name: string;
    email: string;
  } | null;
}

/**
 * Fully populated department for display
 */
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

/**
 * Department list item (minimal fields for dropdowns)
 */
export interface DepartmentListItem {
  _id: string;
  name: string;
  code: string;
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
 * Form values for creating/updating department
 */
export interface DepartmentFormValues {
  name: string;
  code: string;
  description?: string;
  parentId?: string;
  headId?: string;
}

/**
 * Safe department data for client (without sensitive info)
 */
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
