'use server';

import { withPermission, ActionResponse } from "@/lib/auth-helper";
import { kpiTemplateSchema, KPITemplateFormValues } from "@/lib/validations/kpi-template.schema";
import { KPITemplate, IKPITemplate } from "@/models/KPITemplate";
import { revalidatePath } from "next/cache";
import { ClientSafeError } from "@/lib/errors";
import { logActionError } from "@/lib/logger";
import mongoose from "mongoose";

// Types for populated fields
interface PopulatedKPITemplate extends Omit<IKPITemplate, 'category' | 'academicYearId'> {
    category: { _id: mongoose.Types.ObjectId; name: string; color: string; category: string } | null;
    academicYearId: { _id: mongoose.Types.ObjectId; name: string } | null;
}

export type KPITemplateClientSafe = {
    _id: string;
    code: string;
    name: string;
    categoryId: string;
    categoryName?: string;
    categoryColor?: string;
    categoryCode?: string; // e.g. 'teaching'
    academicYearId?: string;
    academicYearName?: string;
    targetValue?: number;
    unit: string;
    frequency: string;
    isQuantitative: boolean;
    description?: string;
    createdAt: string;
    updatedAt: string;
};

function toClientSafe(doc: PopulatedKPITemplate): KPITemplateClientSafe {
    return {
        _id: String(doc._id),
        code: doc.code,
        name: doc.name,
        categoryId: doc.category ? String(doc.category._id) : '',
        categoryName: doc.category?.name,
        categoryColor: doc.category?.color,
        categoryCode: doc.category?.category,
        academicYearId: doc.academicYearId ? String(doc.academicYearId._id) : undefined,
        academicYearName: doc.academicYearId?.name,
        targetValue: doc.targetValue,
        unit: doc.unit,
        frequency: doc.frequency,
        isQuantitative: doc.isQuantitative,
        description: doc.description,
        createdAt: doc.createdAt.toISOString(),
        updatedAt: doc.updatedAt.toISOString(),
    };
}

export async function getKPITemplates(): Promise<ActionResponse<KPITemplateClientSafe[]>> {
    return withPermission({ kpiTemplate: ['read'] }, async () => {
        try {
            const templates = await KPITemplate.find()
                .populate<{ category: PopulatedKPITemplate['category'] }>("category", "name color category")
                .populate<{ academicYearId: PopulatedKPITemplate['academicYearId'] }>("academicYearId", "name")
                .sort({ createdAt: -1 })
                .lean<PopulatedKPITemplate[]>()
                .exec();

            return templates.map(toClientSafe);
        } catch (error) {
            logActionError('KPITemplate', 'getKPITemplates', error);
            throw new ClientSafeError('Không thể tải danh sách mẫu KPI.');
        }
    });
}

export async function createKPITemplate(data: KPITemplateFormValues): Promise<ActionResponse<KPITemplateClientSafe>> {
    return withPermission({}, async () => {
        try {
            const validation = kpiTemplateSchema.safeParse(data);
            if (!validation.success) throw new ClientSafeError('Dữ liệu không hợp lệ');

            const existing = await KPITemplate.findOne({ code: validation.data.code }).lean<{ _id: unknown }>().exec();
            if (existing) {
                throw new ClientSafeError(`Mã KPI "${validation.data.code}" đã tồn tại`);
            }

            const newItem = new KPITemplate({
                ...validation.data,
                academicYearId: validation.data.academicYearId || null
            });
            await newItem.save();

            // Populate for return
            const populated = await KPITemplate.findById(newItem._id)
                .populate<{ category: PopulatedKPITemplate['category'] }>("category", "name color category")
                .populate<{ academicYearId: PopulatedKPITemplate['academicYearId'] }>("academicYearId", "name")
                .lean<PopulatedKPITemplate>()
                .exec();

            if (!populated) throw new Error('Failed to retrieve created template');

            revalidatePath('/manage/kpi-templates');
            return toClientSafe(populated);
        } catch (error) {
            if (error instanceof ClientSafeError) throw error;
            logActionError('KPITemplate', 'createKPITemplate', error);
            throw new ClientSafeError('Không thể tạo mẫu KPI.');
        }
    });
}

export async function updateKPITemplate(id: string, data: KPITemplateFormValues): Promise<ActionResponse<KPITemplateClientSafe>> {
    return withPermission({}, async () => {
        try {
            const validation = kpiTemplateSchema.safeParse(data);
            if (!validation.success) throw new ClientSafeError('Dữ liệu không hợp lệ');

            const existingCode = await KPITemplate.findOne({ code: validation.data.code, _id: { $ne: id } }).lean<{ _id: unknown }>().exec();
            if (existingCode) throw new ClientSafeError(`Mã KPI "${validation.data.code}" đã tồn tại`);

            const updated = await KPITemplate.findByIdAndUpdate(id, {
                ...validation.data,
                academicYearId: validation.data.academicYearId || null
            }, { new: true })
                .populate<{ category: PopulatedKPITemplate['category'] }>("category", "name color category")
                .populate<{ academicYearId: PopulatedKPITemplate['academicYearId'] }>("academicYearId", "name")
                .lean<PopulatedKPITemplate>()
                .exec();

            if (!updated) throw new ClientSafeError('Không tìm thấy mẫu KPI');

            revalidatePath('/manage/kpi-templates');
            return toClientSafe(updated);
        } catch (error) {
            if (error instanceof ClientSafeError) throw error;
            logActionError('KPITemplate', 'updateKPITemplate', error);
            throw new ClientSafeError('Không thể cập nhật mẫu KPI.');
        }
    });
}

export async function deleteKPITemplate(id: string): Promise<ActionResponse<boolean>> {
    return withPermission({}, async () => {
        try {
            const deleted = await KPITemplate.findByIdAndDelete(id).lean<{ _id: unknown }>().exec();
            if (!deleted) throw new ClientSafeError('Không tìm thấy mẫu KPI');

            revalidatePath('/manage/kpi-templates');
            return true;
        } catch (error) {
            logActionError('KPITemplate', 'deleteKPITemplate', error);
            throw new ClientSafeError('Không thể xóa mẫu KPI.');
        }
    });
}
