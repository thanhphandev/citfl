import mongoose, { Document, Schema } from "mongoose";

export interface ICategory extends Document {
  name: string;
  category: string;
  color: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

const CategorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true },
    category: { type: String, required: true }, // slug or unique identifier
    color: { type: String, required: true, default: "#000000" },
    description: String,
  },
  { timestamps: true }
);

export const Category = mongoose.models.Category || mongoose.model<ICategory>("Category", CategorySchema);