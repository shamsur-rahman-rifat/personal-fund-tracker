import mongoose from "mongoose";

/**
 * API keys that let a user's own MCP client authenticate as them.
 * Only the SHA-256 hash of the raw key is ever stored; the raw value is
 * shown to the user once, at creation time, and never again.
 */
const ApiKeySchema = new mongoose.Schema(
  {
    clerkId: {
      type: String,
      required: [true, "Clerk user ID is required"],
      index: true,
    },
    label: {
      type: String,
      trim: true,
      maxlength: [50, "Label cannot exceed 50 characters"],
      default: "MCP Key",
    },
    keyHash: {
      type: String,
      required: true,
      unique: true,
    },
    keyPrefix: {
      type: String,
      required: true,
    },
    lastUsedAt: {
      type: Date,
      default: null,
    },
    revokedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

ApiKeySchema.index({ clerkId: 1, revokedAt: 1 });

const ApiKey = mongoose.models.ApiKey || mongoose.model("ApiKey", ApiKeySchema);

export default ApiKey;
