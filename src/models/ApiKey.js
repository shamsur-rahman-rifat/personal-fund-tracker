import mongoose from "mongoose";

const ApiKeySchema = new mongoose.Schema(
  {
    clerkId: {
      type: String,
      required: [true, "Clerk user ID is required"],
      index: true,
    },
    name: {
      type: String,
      trim: true,
      maxlength: [100, "Key name cannot exceed 100 characters"],
      default: "Default MCP Key",
    },
    keyHash: {
      type: String,
      required: [true, "Key hash is required"],
      unique: true,
      index: true,
    },
    keyPrefix: {
      type: String,
      required: [true, "Key prefix is required"],
    },
    lastUsedAt: {
      type: Date,
      default: null,
    },
    revokedAt: {
      type: Date,
      default: null,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

ApiKeySchema.index({ clerkId: 1, revokedAt: 1 });

const ApiKey =
  mongoose.models.ApiKey || mongoose.model("ApiKey", ApiKeySchema);

export default ApiKey;
