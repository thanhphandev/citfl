import mongoose, { Document, Model, Schema } from "mongoose"

export interface IVerification extends Document {
  _id: string
  identifier: string
  value: string
  expiresAt: Date
  createdAt: Date
  updatedAt: Date
}

const VerificationSchema = new Schema<IVerification>(
  {
    identifier: {
      type: String,
      required: true,
    },
    value: {
      type: String,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  }
)

// Indexes
VerificationSchema.index({ identifier: 1 })
VerificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }) // TTL index

const Verification: Model<IVerification> =
  mongoose.models.Verification || mongoose.model<IVerification>("Verification", VerificationSchema)

export default Verification
