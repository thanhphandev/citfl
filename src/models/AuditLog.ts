import mongoose, { Schema, Document } from "mongoose";

export interface IAuditLog extends Document {
    userId?: Schema.Types.ObjectId;
    action: string;
    resourceType: string;
    resourceId?: string;
    details?: Record<string, unknown>;
    ipAddress?: string;
    userAgent?: string;
    status: "success" | "failure";
    createdAt: Date;
    updatedAt: Date;
}

const AuditLogSchema = new Schema<IAuditLog>(
    {
        userId: { type: Schema.Types.ObjectId, ref: "User" },
        action: { type: String, required: true },
        resourceType: { type: String, required: true },
        resourceId: String,
        details: { type: Schema.Types.Mixed },
        ipAddress: String,
        userAgent: String,
        status: { type: String, enum: ["success", "failure"], default: "success" },
    },
    { timestamps: true }
);

// Indexes for common queries
AuditLogSchema.index({ userId: 1 });
AuditLogSchema.index({ resourceType: 1, resourceId: 1 });
AuditLogSchema.index({ createdAt: -1 });
AuditLogSchema.index({ action: 1 });

export const AuditLog =
    mongoose.models.AuditLog ||
    mongoose.model<IAuditLog>("AuditLog", AuditLogSchema);
