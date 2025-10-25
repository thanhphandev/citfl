import mongoose, { Document, Schema } from "mongoose";

export interface IKPI extends Document {
  name: string;
  description?: string;
  schoolYear: string;
  schoolYearId: Schema.Types.ObjectId;
  categories: Schema.Types.ObjectId[];
  tasks: Schema.Types.ObjectId[];
  assignments: Schema.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const KPISchema = new Schema<IKPI>(
  {
    name: { type: String, required: true },
    description: String,
    schoolYear: { type: String, required: true },
    schoolYearId: {
      type: Schema.Types.ObjectId,
      ref: "SchoolYear",
      required: true,
    },
    categories: [{ type: Schema.Types.ObjectId, ref: "Category" }],
    tasks: [{ type: Schema.Types.ObjectId, ref: "Task" }],
    assignments: [{ type: Schema.Types.ObjectId, ref: "TaskAssignment" }],
  },
  { timestamps: true }
);

KPISchema.index({ schoolYearId: 1 });

export const KPI = mongoose.models.KPI || mongoose.model<IKPI>("KPI", KPISchema);