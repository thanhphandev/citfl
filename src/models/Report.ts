import mongoose, { Schema, Document } from "mongoose";

export interface IAttachment {
    name: string;
    url: string;
    type: string;
    size: number;
    uploadedAt: Date;
}

export interface IReport extends Document {
    assignmentId: Schema.Types.ObjectId;
    userId: Schema.Types.ObjectId;
    value: number;
    notes: string;
    executionDate: Date;

    attachments: IAttachment[];

    status: "draft" | "submitted" | "returned" | "approved" | "appealing" | "completed";
    history: {
        actorId: Schema.Types.ObjectId;
        action: string;
        timestamp: Date;
        note: string;
    }[];

    createdAt: Date;
    updatedAt: Date;
}

const ReportSchema = new Schema<IReport>({
    assignmentId: { type: Schema.Types.ObjectId, ref: "KPIAssignment", required: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    value: { type: Number, required: true },
    notes: String,
    executionDate: { type: Date, required: true },
    attachments: [{
        name: { type: String, required: true },
        url: { type: String, required: true },
        type: { type: String, required: true },
        size: { type: Number, required: true }
    }],
    status: {
        type: String,
        enum: ["draft", "submitted", "returned", "approved", "appealing", "completed"],
        default: "draft"
    },
    history: [{
        actorId: { type: Schema.Types.ObjectId, ref: "User" },
        action: { type: String, enum: ["submit", "approve", "return", "appeal", "complete"], required: true },
        timestamp: { type: Date, default: Date.now },
        notpe: String
    }]
}, {
    timestamps: true
})

export const Report = mongoose.models.Report || mongoose.model<IReport>("Report", ReportSchema);