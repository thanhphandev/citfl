'use server';

import { withPermission, ActionResponse } from "@/lib/auth-helper";
import { academicYearSchema, AcademicYearFormValues } from "@/lib/validations/academic-year.schema";
import { AcademicYear, IAcademicYear } from "@/models/AcademicYear";
import { revalidatePath } from "next/cache";
import { ClientSafeError } from "@/lib/errors";
import { logActionError } from "@/lib/logger";

export type AcademicYearClientSafe = {
    _id: string;
    name: string;
    startDate: string;
    endDate: string;
    description?: string;
    createdAt: string;
    updatedAt: string;
};

function toClientSafe(doc: IAcademicYear): AcademicYearClientSafe {
    return {
        _id: String(doc._id),
        name: doc.name,
        startDate: doc.startDate.toISOString(),
        endDate: doc.endDate.toISOString(),
        description: doc.description,
        createdAt: doc.createdAt.toISOString(),
        updatedAt: doc.updatedAt.toISOString(),
    };
}

export async function getAcademicYears(): Promise<ActionResponse<AcademicYearClientSafe[]>> {
    return withPermission({}, async () => {
        try {
            const years = await AcademicYear.find().sort({ startDate: -1 }).lean<IAcademicYear[]>().exec();
            return years.map(toClientSafe);
        } catch (error) {
            logActionError('AcademicYear', 'getAcademicYears', error);
            throw new ClientSafeError('Không thể tải danh sách niên khóa.');
        }
    });
}

export async function createAcademicYear(data: AcademicYearFormValues): Promise<ActionResponse<AcademicYearClientSafe>> {
    return withPermission({}, async () => {
        try {
            const validation = academicYearSchema.safeParse(data);
            if (!validation.success) throw new ClientSafeError('Dữ liệu không hợp lệ');

            const newItem = new AcademicYear(validation.data);
            await newItem.save();

            revalidatePath('/manage/academic-years');
            return toClientSafe(newItem);
        } catch (error) {
            if (error instanceof ClientSafeError) throw error;
            logActionError('AcademicYear', 'createAcademicYear', error);
            throw new ClientSafeError('Không thể tạo niên khóa.');
        }
    });
}

export async function updateAcademicYear(id: string, data: AcademicYearFormValues): Promise<ActionResponse<AcademicYearClientSafe>> {
    return withPermission({}, async () => {
        try {
            const validation = academicYearSchema.safeParse(data);
            if (!validation.success) throw new ClientSafeError('Dữ liệu không hợp lệ');

            const updated = await AcademicYear.findByIdAndUpdate(id, validation.data, { new: true }).lean<IAcademicYear>().exec();
            if (!updated) throw new ClientSafeError('Không tìm thấy niên khóa');

            revalidatePath('/manage/academic-years');
            return toClientSafe(updated);
        } catch (error) {
            if (error instanceof ClientSafeError) throw error;
            logActionError('AcademicYear', 'updateAcademicYear', error);
            throw new ClientSafeError('Không thể cập nhật niên khóa.');
        }
    });
}

export async function deleteAcademicYear(id: string): Promise<ActionResponse<boolean>> {
    return withPermission({}, async () => {
        try {
            const deleted = await AcademicYear.findByIdAndDelete(id).lean<{ _id: unknown }>().exec();
            if (!deleted) throw new ClientSafeError('Không tìm thấy niên khóa');

            revalidatePath('/manage/academic-years');
            return true;
        } catch (error) {
            logActionError('AcademicYear', 'deleteAcademicYear', error);
            throw new ClientSafeError('Không thể xóa niên khóa.');
        }
    });
}
