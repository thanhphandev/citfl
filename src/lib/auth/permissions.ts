import { createAccessControl } from "better-auth/plugins/access";
import { defaultStatements, adminAc } from "better-auth/plugins/admin/access"

export const statement = {
  ...defaultStatements,
  category: ["create", "read", "update", "delete"],
  department: ["create", "read", "update", "delete"],
  kpi: ["create", "read", "update", "delete", "approve"],
  user: ["create", "read", "update", "delete", "ban"],
  kpiTemplate: ["create", "read", "update", "delete"],
  assignment: ["create", "read", "update", "delete", "assign"],
  report: ["create", "read", "update", "submit", "approve", "return"],
} as const;

export const ac = createAccessControl(statement)

export const staff = ac.newRole({
  category: ["read"],
  department: ["read"],
  kpi: ["read"],
  user: ["read"],
  kpiTemplate: ["read"],
  assignment: ["read"],
  report: ["create", "read", "update", "submit"],
})

export const manager = ac.newRole({
  ...staff.statements,
  department: ["create", "update", "read"],
  kpi: ["create", "update", "approve"],
  user: ["create", "read", "update", "ban"],
  kpiTemplate: ["read"],
  assignment: ["create", "read", "update", "assign"],
  report: ["read", "approve", "return"],
})

export const admin = ac.newRole({
  ...adminAc.statements,
  ...manager.statements,
  department: ["create", "read", "update", "delete"],
  user: ["create", "read", "update", "delete", "ban"],
  category: ["create", "read", "update", "delete"],
  kpiTemplate: ["create", "read", "update", "delete"],
  assignment: ["create", "read", "update", "delete", "assign"],
  report: ["create", "read", "update", "submit", "approve", "return"],
})

export type MutablePermissions = {
  [K in keyof typeof ac.statements]?: (typeof ac.statements[K][number])[];
};
