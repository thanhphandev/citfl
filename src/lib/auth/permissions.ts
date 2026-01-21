import { createAccessControl } from "better-auth/plugins/access";
import { defaultStatements, adminAc } from "better-auth/plugins/admin/access"

export const statement = {
  ...defaultStatements,
  category: ["create", "read", "update", "delete"],
  department: ["create", "read", "update", "delete"],
  kpi: ["create", "read", "update", "delete", "approve"],
  user: ["create", "read", "update", "delete", "ban"],
  kpiTemplate: ["create", "read", "update", "delete"],
} as const;

export const ac = createAccessControl(statement)

export const staff = ac.newRole({
  category: ["read"],
  department: ["read"],
  kpi: ["read"],
  user: ["read"],
})

export const manager = ac.newRole({
  ...staff.statements,
  department: ["create", "update", "read"],
  kpi: ["create", "update", "approve"],
  user: ["create", "read", "update", "ban"],
})

export const admin = ac.newRole({
  ...adminAc.statements,
  ...manager.statements,
  department: ["create", "read", "update", "delete"],
  user: ["create", "read", "update", "delete", "ban"],
  category: ["create", "read", "update", "delete"],
  kpiTemplate: ["create", "read", "update", "delete"],
})

export type MutablePermissions = {
  [K in keyof typeof ac.statements]?: (typeof ac.statements[K][number])[];
};