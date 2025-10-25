import mongoose, { Document, Schema } from "mongoose";

export interface ICategory extends Document {
  name: string;
  description?: string;
  kpiId: Schema.Types.ObjectId;
  phone?: string;
  email?: string;
  department?: string;
  parentDepartmentId?: Schema.Types.ObjectId;
  tasks: Schema.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const CategorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true },
    description: String,
    kpiId: {
      type: Schema.Types.ObjectId,
      ref: "KPI",
      required: true,
    },
    phone: String,
    email: String,
    department: String,
    parentDepartmentId: {
      type: Schema.Types.ObjectId,
      ref: "Department",
    },
    tasks: [{ type: Schema.Types.ObjectId, ref: "Task" }],
  },
  { timestamps: true }
);

CategorySchema.index({ kpiId: 1 });
CategorySchema.index({ parentDepartmentId: 1 });

export const Category = mongoose.models.Category || mongoose.model<ICategory>("Category", CategorySchema);