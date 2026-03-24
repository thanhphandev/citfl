'use server';

import { withPermission, withAuth, ActionResponse } from "@/lib/auth-helper";
import { reportSchema, ReportFormValues } from "@/lib/validations/report.schema";
import { Report, IReport, IAttachment } from "@/models/Report";
import { Assignment } from "@/models/Assignment";
import { revalidatePath } from "next/cache";
import { ClientSafeError } from "@/lib/errors";
import { logActionError } from "@/lib/logger";

export type ReportClientSafe = {
    _id: string;
    assignmentId: string;
    assignmentTitle?: string;
    userId: string;
    userName?: string;
    value: number;
    notes?: string;
    executionDate: string;
    attachments: IAttachment[];
    status: IReport['status'];
    history: {
        actorId: string;
        actorName?: string;
        action: string;
        timestamp: string;
        note?: string;
    }[];
    createdAt: string;
    updatedAt: string;
};

async function toClientSafe(doc: IReport): Promise<ReportClientSafe> {
    const populated = await doc.populate([
        { path: 'assignmentId', select: 'title' },
        { path: 'userId', select: 'name' },
        { path: 'history.actorId', select: 'name' },
    ]);

    const assignment = populated.assignmentId as unknown as { title: string } | null;
    const user = populated.userId as unknown as { name: string } | null;

    return {
        _id: String(doc._id),
        assignmentId: String(doc.assignmentId),
        assignmentTitle: assignment?.title,
        userId: String(doc.userId),
        userName: user?.name,
        value: doc.value,
        notes: doc.notes,
        executionDate: doc.executionDate.toISOString(),
        attachments: doc.attachments || [],
        status: doc.status,
        history: doc.history.map(h => ({
            actorId: String(h.actorId),
            actorName: (h.actorId as unknown as { name?: string })?.name,
            action: h.action,
            timestamp: h.timestamp.toISOString(),
            note: h.note,
        })),
        createdAt: doc.createdAt.toISOString(),
        updatedAt: doc.updatedAt.toISOString(),
    };
}

export async function getMyReports(): Promise<ActionResponse<ReportClientSafe[]>> {
    return withAuth(async (session) => {
        try {
            const reports = await Report.find({ userId: session.user.id })
                .sort({ createdAt: -1 })
                .exec();

            const results = await Promise.all(reports.map(toClientSafe));
            return results;
        } catch (error) {
            logActionError('Report', 'getMyReports', error);
            throw new ClientSafeError('Không thể tải danh sách báo cáo.');
        }
    });
}

export async function getReportsByAssignment(assignmentId: string): Promise<ActionResponse<ReportClientSafe[]>> {
    return withPermission({ report: ["read"] }, async () => {
        try {
            const reports = await Report.find({ assignmentId })
                .sort({ createdAt: -1 })
                .exec();

            const results = await Promise.all(reports.map(toClientSafe));
            return results;
        } catch (error) {
            logActionError('Report', 'getReportsByAssignment', error);
            throw new ClientSafeError('Không thể tải danh sách báo cáo.');
        }
    });
}

export async function getPendingReports(): Promise<ActionResponse<ReportClientSafe[]>> {
    return withPermission({ report: ["approve"] }, async () => {
        try {
            const reports = await Report.find({ status: 'submitted' })
                .sort({ createdAt: 1 })
                .exec();

            const results = await Promise.all(reports.map(toClientSafe));
            return results;
        } catch (error) {
            logActionError('Report', 'getPendingReports', error);
            throw new ClientSafeError('Không thể tải danh sách báo cáo chờ duyệt.');
        }
    });
}

export async function createReport(data: ReportFormValues): Promise<ActionResponse<ReportClientSafe>> {
    return withAuth(async (session) => {
        try {
            const validation = reportSchema.safeParse(data);
            if (!validation.success) {
                throw new ClientSafeError('Dữ liệu không hợp lệ');
            }

            // Verify assignment exists and user is assignee
            const assignment = await Assignment.findById(validation.data.assignmentId).exec();
            if (!assignment) {
                throw new ClientSafeError('Không tìm thấy phân công');
            }

            const isAssignee = assignment.assigneeIds.some(
                (id: unknown) => String(id) === session.user.id
            );
            if (!isAssignee) {
                throw new ClientSafeError('Bạn không được giao KPI này');
            }

            const newReport = new Report({
                ...validation.data,
                userId: session.user.id,
                status: 'draft',
                history: [],
            });

            await newReport.save();

            revalidatePath('/my-kpi');
            return toClientSafe(newReport);
        } catch (error) {
            if (error instanceof ClientSafeError) throw error;
            logActionError('Report', 'createReport', error);
            throw new ClientSafeError('Không thể tạo báo cáo.');
        }
    });
}

export async function updateReport(id: string, data: Partial<ReportFormValues>): Promise<ActionResponse<ReportClientSafe>> {
    return withAuth(async (session) => {
        try {
            const report = await Report.findById(id).exec();
            if (!report) throw new ClientSafeError('Không tìm thấy báo cáo');

            // Only owner can update
            if (String(report.userId) !== session.user.id) {
                throw new ClientSafeError('Bạn không có quyền chỉnh sửa báo cáo này');
            }

            // Only draft or returned can be updated
            if (!['draft', 'returned'].includes(report.status)) {
                throw new ClientSafeError('Không thể chỉnh sửa báo cáo đã gửi');
            }

            Object.assign(report, data);
            await report.save();

            revalidatePath('/my-kpi');
            return toClientSafe(report);
        } catch (error) {
            if (error instanceof ClientSafeError) throw error;
            logActionError('Report', 'updateReport', error);
            throw new ClientSafeError('Không thể cập nhật báo cáo.');
        }
    });
}

export async function submitReport(id: string): Promise<ActionResponse<ReportClientSafe>> {
    return withAuth(async (session) => {
        try {
            const report = await Report.findById(id).exec();
            if (!report) throw new ClientSafeError('Không tìm thấy báo cáo');

            if (String(report.userId) !== session.user.id) {
                throw new ClientSafeError('Bạn không có quyền gửi báo cáo này');
            }

            if (!['draft', 'returned'].includes(report.status)) {
                throw new ClientSafeError('Chỉ có thể gửi báo cáo nháp hoặc bị trả lại');
            }

            report.status = 'submitted';
            report.history.push({
                actorId: session.user.id,
                action: 'submit',
                timestamp: new Date(),
                note: 'Đã gửi báo cáo',
            });

            await report.save();

            revalidatePath('/my-kpi');
            revalidatePath('/manage/kpi');
            return toClientSafe(report);
        } catch (error) {
            if (error instanceof ClientSafeError) throw error;
            logActionError('Report', 'submitReport', error);
            throw new ClientSafeError('Không thể gửi báo cáo.');
        }
    });
}

export async function approveReport(id: string, note?: string): Promise<ActionResponse<ReportClientSafe>> {
    return withAuth(async (session) => {
        try {
            const report = await Report.findById(id).exec();
            if (!report) throw new ClientSafeError('Không tìm thấy báo cáo');

            if (report.status !== 'submitted') {
                throw new ClientSafeError('Chỉ có thể duyệt báo cáo đã gửi');
            }

            report.status = 'approved';
            report.history.push({
                actorId: session.user.id,
                action: 'approve',
                timestamp: new Date(),
                note: note || 'Đã phê duyệt',
            });

            await report.save();

            // Update assignment current value
            const assignment = await Assignment.findById(report.assignmentId).exec();
            if (assignment) {
                assignment.currentValue += report.value;
                if (assignment.currentValue >= assignment.targetValue) {
                    assignment.status = 'completed';
                } else if (assignment.status === 'not-started') {
                    assignment.status = 'in-progress';
                }
                assignment.reportIds.push(report._id);
                await assignment.save();
            }

            revalidatePath('/my-kpi');
            revalidatePath('/manage/kpi');
            return toClientSafe(report);
        } catch (error) {
            if (error instanceof ClientSafeError) throw error;
            logActionError('Report', 'approveReport', error);
            throw new ClientSafeError('Không thể phê duyệt báo cáo.');
        }
    });
}

export async function returnReport(id: string, note: string): Promise<ActionResponse<ReportClientSafe>> {
    return withAuth(async (session) => {
        try {
            if (!note) throw new ClientSafeError('Vui lòng nhập lý do trả lại');

            const report = await Report.findById(id).exec();
            if (!report) throw new ClientSafeError('Không tìm thấy báo cáo');

            if (report.status !== 'submitted') {
                throw new ClientSafeError('Chỉ có thể trả lại báo cáo đã gửi');
            }

            report.status = 'returned';
            report.history.push({
                actorId: session.user.id,
                action: 'return',
                timestamp: new Date(),
                note,
            });

            await report.save();

            revalidatePath('/my-kpi');
            revalidatePath('/manage/kpi');
            return toClientSafe(report);
        } catch (error) {
            if (error instanceof ClientSafeError) throw error;
            logActionError('Report', 'returnReport', error);
            throw new ClientSafeError('Không thể trả lại báo cáo.');
        }
    });
}

export async function deleteReport(id: string): Promise<ActionResponse<boolean>> {
    return withAuth(async (session) => {
        try {
            const report = await Report.findById(id).exec();
            if (!report) throw new ClientSafeError('Không tìm thấy báo cáo');

            if (String(report.userId) !== session.user.id) {
                throw new ClientSafeError('Bạn không có quyền xóa báo cáo này');
            }

            if (report.status !== 'draft') {
                throw new ClientSafeError('Chỉ có thể xóa báo cáo nháp');
            }

            await Report.findByIdAndDelete(id).exec();

            revalidatePath('/my-kpi');
            return true;
        } catch (error) {
            if (error instanceof ClientSafeError) throw error;
            logActionError('Report', 'deleteReport', error);
            throw new ClientSafeError('Không thể xóa báo cáo.');
        }
    });
}
