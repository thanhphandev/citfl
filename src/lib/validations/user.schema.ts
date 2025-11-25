import { z } from "zod";

/**
 * User form validation schema
 */
export const userSchema = z.object({
  name: z
    .string()
    .min(2, "Tên phải có ít nhất 2 ký tự")
    .max(100, "Tên không được vượt quá 100 ký tự")
    .trim(),
  email: z
    .string()
    .email("Email không hợp lệ")
    .refine(
      (email) => email.endsWith("@agu.edu.vn"),
      "Vui lòng sử dụng email AGU (@agu.edu.vn)"
    ),
  password: z
    .string()
    .min(6, "Mật khẩu phải có ít nhất 6 ký tự")
    .optional()
    .or(z.literal("")),
  departmentId: z.string().optional().or(z.literal("")),
  role: z
    .enum(["staff", "manager", "admin"], {
      message: "Vai trò không hợp lệ",
    })
    .optional(),
  image: z.string().url("URL ảnh không hợp lệ").optional().or(z.literal("")),
});

export type UserFormValues = z.infer<typeof userSchema>;

/**
 * Password update schema (for admin reset)
 */
export const passwordUpdateSchema = z.object({
  password: z
    .string()
    .min(6, "Mật khẩu phải có ít nhất 6 ký tự"),
});

export type PasswordUpdateValues = z.infer<typeof passwordUpdateSchema>;

/**
 * Bulk import row validation schema
 */
export const bulkImportRowSchema = z.object({
  name: z
    .string()
    .min(2, "Tên phải có ít nhất 2 ký tự")
    .max(100, "Tên không được vượt quá 100 ký tự")
    .trim(),
  email: z
    .string()
    .email("Email không hợp lệ")
    .refine(
      (email) => email.endsWith("@agu.edu.vn"),
      "Email phải có đuôi @agu.edu.vn"
    ),
  password: z
    .string()
    .min(6, "Mật khẩu phải có ít nhất 6 ký tự")
    .optional()
    .or(z.literal("")),
  departmentCode: z
    .string()
    .min(1, "Mã đơn vị không được để trống")
    .trim(),
  role: z
    .enum(["staff", "manager", "admin"])
    .optional()
    .default("staff"),
});

export type BulkImportRowValues = z.infer<typeof bulkImportRowSchema>;

/**
 * Bulk import file validation schema
 */
export const bulkImportSchema = z.object({
  users: z.array(bulkImportRowSchema).min(1, "File phải chứa ít nhất 1 người dùng"),
});

export type BulkImportValues = z.infer<typeof bulkImportSchema>;
