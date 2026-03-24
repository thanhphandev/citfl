import { z } from "zod";

export const assignmentSchema = z.object({
    title: z.string().min(1, "Tiêu đề là bắt buộc"),
    kpiTemplateId: z.string().min(1, "Vui lòng chọn mẫu KPI"),
    academicYearId: z.string().min(1, "Vui lòng chọn niên khóa"),
    departmentId: z.string().min(1, "Vui lòng chọn phòng ban"),
    assigneeIds: z.array(z.string()).min(1, "Vui lòng chọn ít nhất một người được giao"),
    targetValue: z.number().min(0, "Giá trị mục tiêu không hợp lệ"),
    unit: z.string().min(1, "Đơn vị tính là bắt buộc"),
    startDate: z.date({ error: "Ngày bắt đầu là bắt buộc" }),
    endDate: z.date({ error: "Ngày kết thúc là bắt buộc" }),
    frequency: z.enum(["daily", "monthly", "quarterly", "yearly", "event", "on-demand"]),
}).refine((data) => data.endDate > data.startDate, {
    message: "Ngày kết thúc phải sau ngày bắt đầu",
    path: ["endDate"],
});

export type AssignmentFormValues = z.infer<typeof assignmentSchema>;

// For bulk assignment
export const bulkAssignmentSchema = z.object({
    kpiTemplateIds: z.array(z.string()).min(1, "Vui lòng chọn ít nhất một mẫu KPI"),
    academicYearId: z.string().min(1, "Vui lòng chọn niên khóa"),
    departmentId: z.string().min(1, "Vui lòng chọn phòng ban"),
    assigneeIds: z.array(z.string()).min(1, "Vui lòng chọn ít nhất một người được giao"),
    startDate: z.date({ error: "Ngày bắt đầu là bắt buộc" }),
    endDate: z.date({ error: "Ngày kết thúc là bắt buộc" }),
});

export type BulkAssignmentFormValues = z.infer<typeof bulkAssignmentSchema>;
