import { z } from "zod";

export const kpiTemplateSchema = z.object({
    name: z.string().min(1, "Tên mẫu KPI là bắt buộc"),
    code: z.string().min(1, "Mã KPI là bắt buộc").regex(/^[a-zA-Z0-9-_]+$/, "Mã chỉ chứa chữ, số, gạch ngang, gạch dưới"),
    category: z.string().min(1, "Danh mục là bắt buộc"),
    academicYearId: z.string().optional().nullable(),
    targetValue: z.number().optional(),
    unit: z.string().min(1, "Đơn vị tính là bắt buộc"),
    frequency: z.enum(["daily", "monthly", "quarterly", "yearly", "event", "on-demand"], {
        message: "Tần suất không hợp lệ",
    }),
    isQuantitative: z.boolean().optional(),
    description: z.string().optional(),
});

export type KPITemplateFormValues = z.infer<typeof kpiTemplateSchema>;
