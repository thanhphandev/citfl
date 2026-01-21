import mongoose, { Schema, model, Document } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string;
  password?: string;
  departmentId?: Schema.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: String,
    email: { type: String, required: true, unique: true },
    emailVerified: { type: Boolean, default: false },
    image: String,
    password: String,
    departmentId: { type: Schema.Types.ObjectId, ref: "Department" }
  },
  { timestamps: true, collection: 'user' }
);

// Indexes for query optimization
UserSchema.index({ departmentId: 1 });

export const User = mongoose.models.User || model<IUser>("User", UserSchema);