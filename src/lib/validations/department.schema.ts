import { z } from 'zod';

export const departmentSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, { message: 'Tên phòng ban phải có ít nhất 2 ký tự.' }),
    code: z
        .string()
        .trim()
        .min(2, { message: 'Mã phòng ban phải có ít nhất 2 ký tự.' })
        .transform((val) => val.toUpperCase()),
    description: z
        .string()
        .trim()
        .optional(),
    parentId: z.string().optional().nullable(),
    headId: z.string().optional().nullable(),
});

export type DepartmentFormValues = z.infer<typeof departmentSchema>;