import { z } from "zod";

export const academicYearSchema = z.object({
    name: z.string().min(1, "Tên niên khóa là bắt buộc"),
    startDate: z.date({ invalid_type_error: "Ngày tháng không hợp lệ", required_error: "Ngày bắt đầu là bắt buộc" }),
    endDate: z.date({ invalid_type_error: "Ngày tháng không hợp lệ", required_error: "Ngày kết thúc là bắt buộc" }),
    description: z.string().optional(),
}).refine((data) => data.endDate > data.startDate, {
    message: "Ngày kết thúc phải sau ngày bắt đầu",
    path: ["endDate"],
});

export type AcademicYearFormValues = z.infer<typeof academicYearSchema>;
