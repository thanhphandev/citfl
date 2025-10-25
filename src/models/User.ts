import mongoose, { Schema, model, Document } from "mongoose";

export interface IUser extends Document {
  name?: string;
  email: string;
  emailVerified: boolean;
  image?: string;
  password?: string;
  fullName?: string;
  departmentId?: Schema.Types.ObjectId;
  roles: string[];
  accounts: Schema.Types.ObjectId[];
  sessions: Schema.Types.ObjectId[];
  createdAssignments: Schema.Types.ObjectId[];
  submittedReports: Schema.Types.ObjectId[];
  approvedReports: Schema.Types.ObjectId[];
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
    fullName: String,
    departmentId: { type: Schema.Types.ObjectId, ref: "Department" },
    roles: { type: [String], default: ["Employee"] },
  },
  { timestamps: true }
);

export const User = mongoose.models.User || model<IUser>("User", UserSchema);