import mongoose, { Document, Schema } from "mongoose";

export interface IDepartment extends Document {
  name: string;
  code: string;
  description?: string;
  parentId?: Schema.Types.ObjectId;
  headId?: Schema.Types.ObjectId;
  ancestors: Schema.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const DepartmentSchema = new Schema<IDepartment>(
  {
    name: { type: String, required: true },
    description: String,
    code: { type: String, required: true },
    parentId: {
      type: Schema.Types.ObjectId,
      ref: "Department",
      default: null
    },
    ancestors: [
      { type: Schema.Types.ObjectId, ref: "Department" },
    ],
    headId: { type: Schema.Types.ObjectId, ref: "User", default: null }
  },
  { timestamps: true }
);

DepartmentSchema.index({ parentDepartmentId: 1 });
export const Department = mongoose.models.Department || mongoose.model<IDepartment>("Department", DepartmentSchema);
