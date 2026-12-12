import mongoose from "mongoose";
import { DEFAULT_PLATFORMS } from "@/constants";

/**
 * Embedded sub-schema for a user's payment platform
 */
const PlatformItemSchema = new mongoose.Schema(
  {
    value: {
      type: String,
      required: [true, "Platform name is required"],
      trim: true,
      maxlength: [50, "Platform name cannot exceed 50 characters"],
    },
    label: {
      type: String,
      required: [true, "Platform label is required"],
      trim: true,
      maxlength: [60, "Platform label cannot exceed 60 characters"],
    },
    icon: {
      type: String,
      default: "💳",
      trim: true,
      maxlength: [10, "Icon cannot exceed 10 characters"],
    },
    color: {
      type: String,
      default: "#14b8a6",
      trim: true,
    },
  },
  { _id: true }
);

/**
 * User Schema
 * Stores per-user configuration such as custom payment platforms
 */
const UserSchema = new mongoose.Schema(
  {
    clerkId: {
      type: String,
      required: [true, "Clerk user ID is required"],
      unique: true,
      index: true,
    },
    platforms: {
      type: [PlatformItemSchema],
      default: () => DEFAULT_PLATFORMS.map((p) => ({ ...p })),
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.models.User || mongoose.model("User", UserSchema);

export default User;
