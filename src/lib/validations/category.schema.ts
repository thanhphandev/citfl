import { z } from "zod";

export const categorySchema = z.object({
    name: z.string().min(1, "Tên danh mục là bắt buộc").max(100, "Tên tối đa 100 ký tự"),
    category: z.string().min(1, "Mã danh mục là bắt buộc").max(50, "Mã tối đa 50 ký tự").regex(/^[a-z0-9-]+$/, "Mã chỉ được chứa chữ thường, số và gạch ngang"),
    color: z.string().regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, "Màu sắc không hợp l (Hex code)"),
    description: z.string().optional(),
});

export type CategoryFormValues = z.infer<typeof categorySchema>;
