import { z } from "zod";

export const attachmentSchema = z.object({
    name: z.string(),
    url: z.string().url(),
    type: z.string(),
    size: z.number(),
});

export const reportSchema = z.object({
    assignmentId: z.string().min(1, "Assignment ID là bắt buộc"),
    value: z.number().min(0, "Giá trị không hợp lệ"),
    notes: z.string().optional(),
    executionDate: z.date({ message: "Ngày thực hiện là bắt buộc" }),
    attachments: z.array(attachmentSchema),
});

export type ReportFormValues = z.infer<typeof reportSchema>;

// For submitting a report
export const submitReportSchema = z.object({
    reportId: z.string().min(1),
});

// For manager actions
export const reportActionSchema = z.object({
    reportId: z.string().min(1),
    note: z.string().optional(),
});

export type ReportActionValues = z.infer<typeof reportActionSchema>;
