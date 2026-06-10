import { z } from "zod";

/**
 * Validation schema for creating/updating a transaction
 */
export const transactionSchema = z.object({
  type: z.enum(["income", "expense"], {
    required_error: "Please select a transaction type",
    invalid_type_error: "Type must be income or expense",
  }),

  amount: z
    .string()
    .min(1, "Amount is required")
    .refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0, {
      message: "Amount must be a positive number",
    }),

  platform: z
    .string()
    .min(1, "Please select a platform"),

  transactionDate: z
    .string()
    .min(1, "Transaction date is required")
    .refine((val) => !isNaN(new Date(val).getTime()), {
      message: "Please enter a valid date",
    }),

  note: z
    .string()
    .max(500, "Note cannot exceed 500 characters")
    .optional()
    .or(z.literal("")),
});

/**
 * Validation schema for date range filters
 */
export const dateRangeSchema = z.object({
  startDate: z.string().optional(),
  endDate: z.string().optional(),
}).refine(
  (data) => {
    if (data.startDate && data.endDate) {
      return new Date(data.startDate) <= new Date(data.endDate);
    }
    return true;
  },
  {
    message: "Start date must be before or equal to end date",
    path: ["endDate"],
  }
);
