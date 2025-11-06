import mongoose, { Document, Schema } from "mongoose";

export interface IKPITemplate extends Document {
    code: string;
    category: Schema.Types.ObjectId;
    academicYearId?: Schema.Types.ObjectId;
    name: string;
    targetValue?: number;
    unit: string;
    frequency: "daily" | "monthly" | "quarterly" | "yearly" | "event" | "on-demand";
    description?: string;
    isQuantitative: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const KPITemplateSchema = new Schema<IKPITemplate>({
    code: { type: String, required: true, unique: true },
    category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    academicYearId: { type: Schema.Types.ObjectId, ref: "AcademicYear" },
    name: { type: String, required: true },
    targetValue: Number,
    unit: { type: String, required: true },
    frequency: { type: String, enum: ["daily", "monthly", "quarterly", "yearly", "event", "on-demand"], required: true },
    description: String,
    isQuantitative: { type: Boolean, required: true, default: true },
},{
    timestamps: true
})

export const KPITemplate = mongoose.models.KPITemplate || mongoose.model<IKPITemplate>("KPITemplate", KPITemplateSchema);