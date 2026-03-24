'use server';

import { withPermission, withAuth, ActionResponse } from "@/lib/auth-helper";
import { assignmentSchema, AssignmentFormValues, bulkAssignmentSchema, BulkAssignmentFormValues } from "@/lib/validations/assignment.schema";
import { Assignment, IAssignment } from "@/models/Assignment";
import { KPITemplate } from "@/models/KPITemplate";
import { revalidatePath } from "next/cache";
import { ClientSafeError } from "@/lib/errors";
import { logActionError } from "@/lib/logger";
import mongoose from "mongoose";

export type AssignmentClientSafe = {
    _id: string;
    title: string;
    kpiTemplateId: string;
    kpiTemplateName?: string;
    kpiTemplateCode?: string;
    academicYearId: string;
    academicYearName?: string;
    departmentId: string;
    departmentName?: string;
    assignerId: string;
    assignerName?: string;
    assigneeIds: string[];
    assigneeNames?: string[];
    assigneesFull?: { _id: string; name: string; email: string; image?: string }[];
    targetValue: number;
    currentValue: number;
    unit: string;
    startDate: string;
    endDate: string;
    frequency: string;
    status: "not-started" | "in-progress" | "completed" | "overdue";
    progress: number;
    createdAt: string;
    updatedAt: string;
};

async function toClientSafe(doc: IAssignment): Promise<AssignmentClientSafe> {
    const populated = await doc.populate([
        { path: 'kpiTemplateId', select: 'name code' },
        { path: 'academicYearId', select: 'name' },
        { path: 'departmentId', select: 'name' },
        { path: 'assignerId', select: 'name' },
        { path: 'assigneeIds', select: 'name email image' },
    ]);

    const kpiTemplate = populated.kpiTemplateId as unknown as { name: string; code: string } | null;
    const academicYear = populated.academicYearId as unknown as { name: string } | null;
    const department = populated.departmentId as unknown as { name: string } | null;
    const assigner = populated.assignerId as unknown as { name: string } | null;
    const assignees = populated.assigneeIds as unknown as { _id: mongoose.Types.ObjectId; name: string; email: string; image?: string }[] | null;

    const progress = doc.targetValue > 0
        ? Math.min(100, Math.round((doc.currentValue / doc.targetValue) * 100))
        : 0;

    return {
        _id: String(doc._id),
        title: doc.title,
        kpiTemplateId: (kpiTemplate as any)?._id ? String((kpiTemplate as any)._id) : String(doc.kpiTemplateId),
        kpiTemplateName: kpiTemplate?.name,
        kpiTemplateCode: kpiTemplate?.code,
        academicYearId: (academicYear as any)?._id ? String((academicYear as any)._id) : String(doc.academicYearId),
        academicYearName: academicYear?.name,
        departmentId: (department as any)?._id ? String((department as any)._id) : String(doc.departmentId),
        departmentName: department?.name,
        assignerId: (assigner as any)?._id ? String((assigner as any)._id) : String(doc.assignerId),
        assignerName: assigner?.name,
        assigneeIds: doc.assigneeIds.map(id => (id as any)?._id ? String((id as any)._id) : String(id)),
        assigneeNames: assignees?.map(a => a.name),
        assigneesFull: assignees?.map(a => ({
            _id: String(a._id),
            name: a.name,
            email: a.email,
            image: a.image
        })),
        targetValue: doc.targetValue,
        currentValue: doc.currentValue,
        unit: doc.unit,
        startDate: doc.startDate.toISOString(),
        endDate: doc.endDate.toISOString(),
        frequency: doc.frequency,
        status: doc.status,
        progress,
        createdAt: doc.createdAt.toISOString(),
        updatedAt: doc.updatedAt.toISOString(),
    };
}

export async function getAssignments(filters?: {
    departmentId?: string;
    academicYearId?: string;
    status?: string;
    assigneeId?: string;
}): Promise<ActionResponse<AssignmentClientSafe[]>> {
    return withPermission({ assignment: ["read"] }, async () => {
        try {
            const query: Record<string, unknown> = {};

            if (filters?.departmentId) query.departmentId = filters.departmentId;
            if (filters?.academicYearId) query.academicYearId = filters.academicYearId;
            if (filters?.status) query.status = filters.status;
            if (filters?.assigneeId) query.assigneeIds = filters.assigneeId;

            const assignments = await Assignment.find(query)
                .sort({ createdAt: -1 })
                .exec();

            const results = await Promise.all(assignments.map(toClientSafe));
            return results;
        } catch (error) {
            logActionError('Assignment', 'getAssignments', error);
            throw new ClientSafeError('Không thể tải danh sách phân công.');
        }
    });
}

export async function getMyAssignments(): Promise<ActionResponse<AssignmentClientSafe[]>> {
    return withAuth(async (session) => {
        try {
            const assignments = await Assignment.find({
                assigneeIds: session.user.id,
            })
                .sort({ endDate: 1 })
                .exec();

            // Update overdue status
            const now = new Date();
            for (const assignment of assignments) {
                if (assignment.status !== 'completed' && new Date(assignment.endDate) < now) {
                    assignment.status = 'overdue';
                    await assignment.save();
                }
            }

            const results = await Promise.all(assignments.map(toClientSafe));
            return results;
        } catch (error) {
            logActionError('Assignment', 'getMyAssignments', error);
            throw new ClientSafeError('Không thể tải danh sách KPI của bạn.');
        }
    });
}

export async function getAssignmentById(id: string): Promise<ActionResponse<AssignmentClientSafe>> {
    return withPermission({ assignment: ["read"] }, async () => {
        try {
            const assignment = await Assignment.findById(id).exec();
            if (!assignment) throw new ClientSafeError('Không tìm thấy phân công');
            return toClientSafe(assignment);
        } catch (error) {
            if (error instanceof ClientSafeError) throw error;
            logActionError('Assignment', 'getAssignmentById', error);
            throw new ClientSafeError('Không thể tải thông tin phân công.');
        }
    });
}

export async function createAssignment(data: AssignmentFormValues): Promise<ActionResponse<AssignmentClientSafe>> {
    return withAuth(async (session) => {
        try {
            const validation = assignmentSchema.safeParse(data);
            if (!validation.success) {
                throw new ClientSafeError('Dữ liệu không hợp lệ');
            }

            const newAssignment = new Assignment({
                ...validation.data,
                assignerId: session.user.id,
                currentValue: 0,
                status: 'not-started',
            });

            await newAssignment.save();

            revalidatePath('/manage/kpi');
            revalidatePath('/my-kpi');
            return toClientSafe(newAssignment);
        } catch (error) {
            if (error instanceof ClientSafeError) throw error;
            logActionError('Assignment', 'createAssignment', error);
            throw new ClientSafeError('Không thể tạo phân công.');
        }
    });
}

export async function bulkCreateAssignments(data: BulkAssignmentFormValues): Promise<ActionResponse<number>> {
    return withAuth(async (session) => {
        try {
            const validation = bulkAssignmentSchema.safeParse(data);
            if (!validation.success) {
                throw new ClientSafeError('Dữ liệu không hợp lệ');
            }

            const templates = await KPITemplate.find({
                _id: { $in: validation.data.kpiTemplateIds },
            }).lean();

            const assignments = templates.map(template => ({
                title: template.name,
                kpiTemplateId: template._id,
                academicYearId: new mongoose.Types.ObjectId(validation.data.academicYearId),
                departmentId: new mongoose.Types.ObjectId(validation.data.departmentId),
                assignerId: new mongoose.Types.ObjectId(session.user.id),
                assigneeIds: validation.data.assigneeIds.map(id => new mongoose.Types.ObjectId(id)),
                targetValue: template.targetValue || 0,
                unit: template.unit,
                frequency: template.frequency,
                startDate: validation.data.startDate,
                endDate: validation.data.endDate,
                currentValue: 0,
                status: 'not-started',
            }));

            const result = await Assignment.insertMany(assignments);

            revalidatePath('/manage/kpi');
            revalidatePath('/my-kpi');
            return result.length;
        } catch (error) {
            if (error instanceof ClientSafeError) throw error;
            logActionError('Assignment', 'bulkCreateAssignments', error);
            throw new ClientSafeError('Không thể tạo phân công hàng loạt.');
        }
    });
}

export async function updateAssignment(id: string, data: Partial<AssignmentFormValues>): Promise<ActionResponse<AssignmentClientSafe>> {
    return withPermission({ assignment: ["update"] }, async () => {
        try {
            const updated = await Assignment.findByIdAndUpdate(id, data, { new: true }).exec();
            if (!updated) throw new ClientSafeError('Không tìm thấy phân công');

            revalidatePath('/manage/kpi');
            revalidatePath('/my-kpi');
            return toClientSafe(updated);
        } catch (error) {
            if (error instanceof ClientSafeError) throw error;
            logActionError('Assignment', 'updateAssignment', error);
            throw new ClientSafeError('Không thể cập nhật phân công.');
        }
    });
}

export async function updateAssignmentStatus(id: string, status: IAssignment['status']): Promise<ActionResponse<AssignmentClientSafe>> {
    return withPermission({ assignment: ["update"] }, async () => {
        try {
            const updated = await Assignment.findByIdAndUpdate(id, { status }, { new: true }).exec();
            if (!updated) throw new ClientSafeError('Không tìm thấy phân công');

            revalidatePath('/manage/kpi');
            revalidatePath('/my-kpi');
            return toClientSafe(updated);
        } catch (error) {
            if (error instanceof ClientSafeError) throw error;
            logActionError('Assignment', 'updateAssignmentStatus', error);
            throw new ClientSafeError('Không thể cập nhật trạng thái.');
        }
    });
}

export async function deleteAssignment(id: string): Promise<ActionResponse<boolean>> {
    return withPermission({ assignment: ["delete"] }, async () => {
        try {
            const deleted = await Assignment.findByIdAndDelete(id).exec();
            if (!deleted) throw new ClientSafeError('Không tìm thấy phân công');

            revalidatePath('/manage/kpi');
            revalidatePath('/my-kpi');
            return true;
        } catch (error) {
            if (error instanceof ClientSafeError) throw error;
            logActionError('Assignment', 'deleteAssignment', error);
            throw new ClientSafeError('Không thể xóa phân công.');
        }
    });
}
