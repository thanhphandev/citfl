import mongoose, { Document, Model, Schema } from "mongoose"

export interface ISession extends Document {
  _id: string
  userId: string
  expiresAt: Date
  token: string
  ipAddress?: string
  userAgent?: string
  createdAt: Date
  updatedAt: Date
}

const SessionSchema = new Schema<ISession>(
  {
    userId: {
      type: String,
      required: true,
      ref: "User",
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    token: {
      type: String,
      required: true,
      unique: true,
    },
    ipAddress: {
      type: String,
    },
    userAgent: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
)

// Indexes
SessionSchema.index({ userId: 1 })
SessionSchema.index({ token: 1 })
SessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }) // TTL index for auto-cleanup

const Session: Model<ISession> =
  mongoose.models.Session || mongoose.model<ISession>("Session", SessionSchema)

export default Session
