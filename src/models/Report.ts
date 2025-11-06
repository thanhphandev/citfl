import mongoose, { Schema, Document} from "mongoose";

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

    status: "submitted" | "approved" | "rejected";
    reviewedBy?: Schema.Types.ObjectId;
    reviewNotes?: string;

    approvedAt?: Date;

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
    status: { type: String, enum: ["submitted", "approved", "rejected"], default: "submitted" },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User" },
    reviewNotes: String,
    approvedAt: Date,
},{
    timestamps: true
})

export const Report = mongoose.models.Report || mongoose.model<IReport>("Report", ReportSchema);