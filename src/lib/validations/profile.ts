import { z } from "zod"

export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Tên phải có ít nhất 2 ký tự")
    .max(120, "Tên quá dài"),
  phone: z
    .string()
    .trim()
    .optional()
    .or(z.literal(""))
    .refine((value) => value === undefined || value === "" || /^[0-9]{9,10}$/.test(value), {
      message: "Số điện thoại không hợp lệ",
    }),
  image: z
    .string()
    .trim()
    .optional()
    .or(z.literal(""))
})

export type ProfileFormValues = z.infer<typeof profileSchema>

export const changePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(6, "Mật khẩu hiện tại phải có ít nhất 6 ký tự"),
    newPassword: z
      .string()
      .min(8, "Mật khẩu mới phải có ít nhất 8 ký tự"),
    confirmNewPassword: z.string().min(1, "Vui lòng nhập lại mật khẩu"),
    revokeOtherSessions: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (data.newPassword === data.currentPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["newPassword"],
        message: "Mật khẩu mới phải khác mật khẩu hiện tại",
      })
    }

    if (data.newPassword !== data.confirmNewPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["confirmNewPassword"],
        message: "Mật khẩu xác nhận không khớp",
      })
    }
  })

export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>

export const setPasswordSchema = z
  .object({
    newPassword: z.string().min(8, "Mật khẩu mới phải có ít nhất 8 ký tự"),
    confirmNewPassword: z
      .string()
      .min(1, "Vui lòng nhập lại mật khẩu"),
  })
  .superRefine((data, ctx) => {
    if (data.newPassword !== data.confirmNewPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["confirmNewPassword"],
        message: "Mật khẩu xác nhận không khớp",
      })
    }
  })

export type SetPasswordFormValues = z.infer<typeof setPasswordSchema>

export const createDeleteAccountSchema = (email: string) =>
  z.object({
    confirmation: z
      .string()
      .trim()
      .min(1, "Vui lòng nhập email để xác nhận")
      .refine((value) => value === email, {
        message: "Email xác nhận không khớp",
      }),
    password: z.string().optional().or(z.literal("")),
  })

export type DeleteAccountFormValues = z.infer<ReturnType<typeof createDeleteAccountSchema>>
