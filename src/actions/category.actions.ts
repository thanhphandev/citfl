'use server';

import { withPermission, ActionResponse } from "@/lib/auth-helper";
import { categorySchema, CategoryFormValues } from "@/lib/validations/category.schema";
import { Category, ICategory } from "@/models/Category";
import { revalidatePath } from "next/cache";
import { ClientSafeError } from "@/lib/errors";
import { logActionError } from "@/lib/logger";

export type CategoryClientSafe = {
    _id: string;
    name: string;
    category: string;
    color: string;
    description?: string;
    createdAt: string;
    updatedAt: string;
};

function toClientSafe(doc: ICategory): CategoryClientSafe {
    return {
        _id: String(doc._id),
        name: doc.name,
        category: doc.category,
        color: doc.color,
        description: doc.description,
        createdAt: doc.createdAt.toISOString(),
        updatedAt: doc.updatedAt.toISOString(),
    };
}

export async function getCategories(): Promise<ActionResponse<CategoryClientSafe[]>> {
    return withPermission({ category: ["read"] }, async () => {
        try {
            const categories = await Category.find().sort({ name: 1 }).lean<ICategory[]>().exec();
            return categories.map(toClientSafe);
        } catch (error) {
            logActionError('Category', 'getCategories', error);
            throw new ClientSafeError('Không thể tải danh sách danh mục.');
        }
    });
}

export async function createCategory(data: CategoryFormValues): Promise<ActionResponse<CategoryClientSafe>> {
    return withPermission({ category: ["create"] }, async () => {
        try {
            const validation = categorySchema.safeParse(data);
            if (!validation.success) {
                throw new ClientSafeError('Dữ liệu không hợp lệ');
            }

            const existing = await Category.findOne({ category: validation.data.category }).lean<{ _id: unknown }>().exec();
            if (existing) {
                throw new ClientSafeError(`Mã danh mục "${validation.data.category}" đã tồn tại`);
            }

            const newCategory = new Category(validation.data);
            await newCategory.save();

            revalidatePath('/manage/categories');
            return toClientSafe(newCategory);
        } catch (error) {
            if (error instanceof ClientSafeError) throw error;
            logActionError('Category', 'createCategory', error);
            throw new ClientSafeError('Không thể tạo danh mục.');
        }
    });
}

export async function updateCategory(id: string, data: CategoryFormValues): Promise<ActionResponse<CategoryClientSafe>> {
    return withPermission({ category: ["update"] }, async () => {
        try {
            const validation = categorySchema.safeParse(data);
            if (!validation.success) throw new ClientSafeError('Dữ liệu không hợp lệ');

            const existingCode = await Category.findOne({ category: validation.data.category, _id: { $ne: id } }).lean<{ _id: unknown }>().exec();
            if (existingCode) throw new ClientSafeError(`Mã danh mục "${validation.data.category}" đã tồn tại`);

            const updated = await Category.findByIdAndUpdate(id, validation.data, { new: true }).lean<ICategory>().exec();
            if (!updated) throw new ClientSafeError('Không tìm thấy danh mục');

            revalidatePath('/manage/categories');
            return toClientSafe(updated);
        } catch (error) {
            if (error instanceof ClientSafeError) throw error;
            logActionError('Category', 'updateCategory', error);
            throw new ClientSafeError('Không thể cập nhật danh mục.');
        }
    });
}

export async function deleteCategory(id: string): Promise<ActionResponse<boolean>> {
    return withPermission({ category: ["delete"] }, async () => {
        try {
            // Check if used in KPI Templates
            // const used = await KPITemplate.exists({ category: id });
            // if (used) throw new ClientSafeError('Danh mục đang được sử dụng trong Mẫu KPI');
            // Ignoring circular dependency check for now, can implement later if needed.

            const deleted = await Category.findByIdAndDelete(id).lean<{ _id: unknown }>().exec();
            if (!deleted) throw new ClientSafeError('Không tìm thấy danh mục');

            revalidatePath('/manage/categories');
            return true;
        } catch (error) {
            if (error instanceof ClientSafeError) throw error;
            logActionError('Category', 'deleteCategory', error);
            throw new ClientSafeError('Không thể xóa danh mục.');
        }
    });
}
