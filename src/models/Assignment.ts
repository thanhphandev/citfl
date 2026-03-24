import mongoose from "mongoose";

export interface IAssignment extends mongoose.Document {
    title: string;
    kpiTemplateId: mongoose.Schema.Types.ObjectId;
    academicYearId: mongoose.Schema.Types.ObjectId;
    departmentId: mongoose.Schema.Types.ObjectId;

    assignerId: mongoose.Schema.Types.ObjectId;
    assigneeIds: mongoose.Schema.Types.ObjectId[];

    targetValue: number;
    currentValue: number;
    unit: string;

    startDate: Date;
    endDate: Date;

    frequency: "monthly" | "quarterly" | "yearly" | "event" | "on-demand" | "daily";

    status: "not-started" | "in-progress" | "completed" | "overdue";

    reportIds: mongoose.Schema.Types.ObjectId[];

    createdAt: Date;
    updatedAt: Date;
}

const AssignmentSchema = new mongoose.Schema<IAssignment>(
    {
        title: { type: String, required: true },
        kpiTemplateId: { type: mongoose.Schema.Types.ObjectId, ref: "KPITemplate", required: true },
        academicYearId: { type: mongoose.Schema.Types.ObjectId, ref: "AcademicYear", required: true },
        departmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Department", required: true },
        assignerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        assigneeIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }],
        targetValue: { type: Number, required: true },
        currentValue: { type: Number, default: 0 },
        unit: { type: String, required: true },
        startDate: { type: Date, required: true },
        endDate: { type: Date, required: true },
        frequency: { type: String, enum: ["daily", "monthly", "quarterly", "yearly", "event", "on-demand"], required: true },
        status: { type: String, enum: ["not-started", "in-progress", "completed", "overdue"], default: "not-started" },
        reportIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Report" }],
    },
    { timestamps: true }
);

export const Assignment = mongoose.models.Assignment || mongoose.model<IAssignment>("Assignment", AssignmentSchema);