import mongoose, { Document, Schema } from "mongoose";

export interface IDepartment extends Document {
  name: string;
  description?: string;
  parentDepartmentId?: Schema.Types.ObjectId;
  childDepartments: Schema.Types.ObjectId[];
  users: Schema.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const DepartmentSchema = new Schema<IDepartment>(
  {
    name: { type: String, required: true },
    description: String,
    parentDepartmentId: {
      type: Schema.Types.ObjectId,
      ref: "Department",
    },
    childDepartments: [
      { type: Schema.Types.ObjectId, ref: "Department" },
    ],
    users: [{ type: Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
    );

DepartmentSchema.index({ parentDepartmentId: 1 });
export const Department = mongoose.models.Department || mongoose.model<IDepartment>("Department", DepartmentSchema);
