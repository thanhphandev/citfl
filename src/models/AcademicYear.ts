import mongoose, { Schema, Document } from "mongoose";

export interface IAcademicYear extends Document {
  name: string;
  description?: string;
  startDate: Date;
  endDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

const AcademicYearSchema = new Schema<IAcademicYear>(
  {
    name: { type: String, required: true },
    description: String,
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
  },
  { timestamps: true }
);

export const AcademicYear = mongoose.models.AcademicYear || mongoose.model<IAcademicYear>("AcademicYear", AcademicYearSchema);