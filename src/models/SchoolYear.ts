import mongoose, { Schema } from "mongoose";

export interface ISchoolYear extends Document {
  name: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

const SchoolYearSchema = new Schema<ISchoolYear>(
  {
    name: { type: String, required: true },
    description: String,
  },
  { timestamps: true }
);

export const SchoolYear = mongoose.models.SchoolYear || mongoose.model<ISchoolYear>("SchoolYear", SchoolYearSchema);