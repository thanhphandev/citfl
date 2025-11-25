import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .email("Email không hợp lệ")
    .refine(
      (email) => email.endsWith("@student.agu.edu.vn") || email.endsWith("@teacher.agu.edu.vn"),
      "Vui lòng sử dụng email AGU (@agu.edu.vn) để đăng nhập",
    ),
  password: z.string().min(1, "Mật khẩu là bắt buộc").min(6, "Mật khẩu phải có ít nhất 6 ký tự"),
});

export type LoginFormData = z.infer<typeof loginSchema>;

export const forgotPasswordSchema = z.object({
  email: z
    .email("Email không hợp lệ")
    .refine(
      (email) => email.endsWith("@student.agu.edu.vn") || email.endsWith("@teacher.agu.edu.vn"),
      "Vui lòng sử dụng email AGU (@agu.edu.vn) để đặt lại mật khẩu",
    ),
});

export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;


export const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(1, "Mật khẩu là bắt buộc")
      .min(8, "Mật khẩu phải có ít nhất 8 ký tự")
      .regex(/[A-Z]/, "Mật khẩu phải có ít nhất 1 chữ hoa")
      .regex(/[a-z]/, "Mật khẩu phải có ít nhất 1 chữ thường")
      .regex(/[0-9]/, "Mật khẩu phải có ít nhất 1 số"),
    confirmPassword: z.string().min(1, "Xác nhận mật khẩu là bắt buộc"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Mật khẩu xác nhận không khớp",
    path: ["confirmPassword"],
  });

export type ResetPasswordFormData = z.infer<typeof resetPasswordSchema>;
