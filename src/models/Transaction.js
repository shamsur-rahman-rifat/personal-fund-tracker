import mongoose from "mongoose";
import { PLATFORMS } from "@/constants";

const platformValues = PLATFORMS.map((p) => p.value);

/**
 * Transaction Schema
 * Each transaction is owned by a Clerk user (clerkId)
 * Indexes are created for efficient querying and filtering
 */
const TransactionSchema = new mongoose.Schema(
  {
    // Clerk user ID - links transaction to authenticated user
    clerkId: {
      type: String,
      required: [true, "Clerk user ID is required"],
      index: true, // Index for fast user-specific queries
    },

    // Transaction type: income or expense
    type: {
      type: String,
      enum: {
        values: ["income", "expense"],
        message: "Type must be either 'income' or 'expense'",
      },
      required: [true, "Transaction type is required"],
      index: true,
    },

    // Transaction amount in BDT (Bangladesh Taka)
    amount: {
      type: Number,
      required: [true, "Amount is required"],
      min: [0.01, "Amount must be greater than 0"],
      validate: {
        validator: (v) => Number.isFinite(v) && v > 0,
        message: "Amount must be a positive number",
      },
    },

    // Payment platform/method
    platform: {
      type: String,
      required: [true, "Platform is required"],
      index: true,
    },

    // Optional note/description for the transaction
    note: {
      type: String,
      maxlength: [500, "Note cannot exceed 500 characters"],
      trim: true,
      default: "",
    },

    // The actual date of the transaction (user-specified)
    transactionDate: {
      type: Date,
      required: [true, "Transaction date is required"],
      index: true,
    },
  },
  {
    // Automatically add createdAt and updatedAt timestamps
    timestamps: true,
  }
);

// Compound indexes for common query patterns
// Query: transactions by user + type (income/expense filtering)
TransactionSchema.index({ clerkId: 1, type: 1 });

// Query: transactions by user + date range (reports)
TransactionSchema.index({ clerkId: 1, transactionDate: -1 });

// Query: transactions by user + platform (platform filtering)
TransactionSchema.index({ clerkId: 1, platform: 1 });

// Query: dashboard - sort by date descending
TransactionSchema.index({ clerkId: 1, transactionDate: -1, type: 1 });

/**
 * Get or create the Transaction model
 * Prevents "Cannot overwrite model once compiled" error in development
 */
const Transaction =
  mongoose.models.Transaction ||
  mongoose.model("Transaction", TransactionSchema);

export default Transaction;
