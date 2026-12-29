import { z } from "zod";
import connectDB from "@/lib/mongodb";
import Transaction from "@/models/Transaction";
import { parseOrThrow } from "./validate.js";

/**
 * Called by both the dashboard's server actions and the MCP tools, so the
 * two can never drift: every caller passes the owning user's Clerk id
 * explicitly (never reads it from a session itself) and gets the same
 * ownership checks and validation either way.
 */

export const transactionInputSchema = z.object({
  type: z.enum(["income", "expense"], {
    message: "Type must be either 'income' or 'expense'",
  }),
  amount: z
    .number({ message: "Amount is required" })
    .positive("Amount must be greater than 0")
    .finite("Amount must be a valid number"),
  platform: z.string().trim().min(1, "Platform is required").max(50),
  transactionDate: z.coerce.date({ message: "Please enter a valid date" }),
  note: z.string().trim().max(500, "Note cannot exceed 500 characters").optional().default(""),
});

export const transactionListFilterSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  type: z.enum(["income", "expense", ""]).optional().default(""),
  platform: z.string().optional().default(""),
  search: z.string().optional().default(""),
  startDate: z.string().optional().default(""),
  endDate: z.string().optional().default(""),
  sortBy: z.enum(["transactionDate", "amount", "createdAt"]).optional().default("transactionDate"),
  sortOrder: z.enum(["asc", "desc"]).optional().default("desc"),
});

export const dateRangeSchema = z.object({
  startDate: z.string().optional().default(""),
  endDate: z.string().optional().default(""),
});

/** Verify a transaction belongs to `ownerId`. Prevents accessing other users' data. */
async function verifyOwnership(transactionId, ownerId) {
  const transaction = await Transaction.findById(transactionId);
  if (!transaction) {
    throw new Error("Transaction not found");
  }
  if (transaction.clerkId !== ownerId) {
    throw new Error("Unauthorized: This transaction doesn't belong to you");
  }
  return transaction;
}

export async function createTransaction(ownerId, rawInput) {
  const input = parseOrThrow(transactionInputSchema, rawInput);
  await connectDB();
  const transaction = await Transaction.create({ clerkId: ownerId, ...input });
  return JSON.parse(JSON.stringify(transaction));
}

export async function updateTransaction(ownerId, transactionId, rawInput) {
  const input = parseOrThrow(transactionInputSchema, rawInput);
  await connectDB();
  await verifyOwnership(transactionId, ownerId);
  const updated = await Transaction.findByIdAndUpdate(transactionId, input, {
    new: true,
    runValidators: true,
  });
  return JSON.parse(JSON.stringify(updated));
}

export async function deleteTransaction(ownerId, transactionId) {
  await connectDB();
  await verifyOwnership(transactionId, ownerId);
  await Transaction.findByIdAndDelete(transactionId);
}

export async function getTransaction(ownerId, transactionId) {
  await connectDB();
  const transaction = await verifyOwnership(transactionId, ownerId);
  return JSON.parse(JSON.stringify(transaction));
}

export async function listTransactions(ownerId, rawParams) {
  const params = parseOrThrow(transactionListFilterSchema, rawParams ?? {});
  await connectDB();

  const limit = 10;
  const skip = (params.page - 1) * limit;

  const filter = { clerkId: ownerId };
  if (params.type) filter.type = params.type;
  if (params.platform) filter.platform = params.platform;
  if (params.search) {
    filter.$or = [
      { note: { $regex: params.search, $options: "i" } },
      { platform: { $regex: params.search, $options: "i" } },
    ];
  }
  if (params.startDate || params.endDate) {
    filter.transactionDate = {};
    if (params.startDate) filter.transactionDate.$gte = new Date(params.startDate);
    if (params.endDate) {
      const end = new Date(params.endDate);
      end.setHours(23, 59, 59, 999);
      filter.transactionDate.$lte = end;
    }
  }

  const sort = { [params.sortBy]: params.sortOrder === "asc" ? 1 : -1 };

  const [transactions, totalCount] = await Promise.all([
    Transaction.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    Transaction.countDocuments(filter),
  ]);

  return {
    transactions: JSON.parse(JSON.stringify(transactions)),
    totalCount,
    totalPages: Math.ceil(totalCount / limit),
    currentPage: params.page,
  };
}

export async function getDashboardSummary(ownerId) {
  await connectDB();

  const totals = await Transaction.aggregate([
    { $match: { clerkId: ownerId } },
    { $group: { _id: "$type", total: { $sum: "$amount" }, count: { $sum: 1 } } },
  ]);

  const incomeData = totals.find((t) => t._id === "income") || { total: 0, count: 0 };
  const expenseData = totals.find((t) => t._id === "expense") || { total: 0, count: 0 };

  const recentTransactions = await Transaction.find({ clerkId: ownerId })
    .sort({ transactionDate: -1 })
    .limit(10)
    .lean();

  const twelveMonthsAgo = new Date();
  twelveMonthsAgo.setDate(1);
  twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11);
  twelveMonthsAgo.setHours(0, 0, 0, 0);

  const monthlyData = await Transaction.aggregate([
    { $match: { clerkId: ownerId, transactionDate: { $gte: twelveMonthsAgo } } },
    {
      $group: {
        _id: {
          year: { $year: "$transactionDate" },
          month: { $month: "$transactionDate" },
          type: "$type",
        },
        total: { $sum: "$amount" },
      },
    },
    { $sort: { "_id.year": 1, "_id.month": 1 } },
  ]);

  const platformData = await Transaction.aggregate([
    { $match: { clerkId: ownerId } },
    { $group: { _id: "$platform", total: { $sum: "$amount" }, count: { $sum: 1 } } },
    { $sort: { total: -1 } },
  ]);

  const allTransactions = await Transaction.find({ clerkId: ownerId })
    .sort({ transactionDate: 1 })
    .select("type amount transactionDate")
    .lean();

  return {
    totalIncome: incomeData.total,
    totalExpense: expenseData.total,
    availableFund: incomeData.total - expenseData.total,
    totalTransactions: incomeData.count + expenseData.count,
    recentTransactions: JSON.parse(JSON.stringify(recentTransactions)),
    monthlyData: JSON.parse(JSON.stringify(monthlyData)),
    platformData: JSON.parse(JSON.stringify(platformData)),
    allTransactions: JSON.parse(JSON.stringify(allTransactions)),
  };
}

export async function getReport(ownerId, rawParams) {
  const { startDate, endDate } = parseOrThrow(dateRangeSchema, rawParams ?? {});
  await connectDB();

  const filter = { clerkId: ownerId };
  if (startDate || endDate) {
    filter.transactionDate = {};
    if (startDate) filter.transactionDate.$gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      filter.transactionDate.$lte = end;
    }
  }

  const [summaryData, platformBreakdown, dailyData, allTransactions] = await Promise.all([
    Transaction.aggregate([
      { $match: filter },
      {
        $group: {
          _id: "$type",
          total: { $sum: "$amount" },
          count: { $sum: 1 },
          avgAmount: { $avg: "$amount" },
        },
      },
    ]),
    Transaction.aggregate([
      { $match: filter },
      {
        $group: {
          _id: { platform: "$platform", type: "$type" },
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
    ]),
    Transaction.aggregate([
      { $match: filter },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: "%Y-%m-%d", date: "$transactionDate" } },
            type: "$type",
          },
          total: { $sum: "$amount" },
        },
      },
      { $sort: { "_id.date": 1 } },
    ]),
    Transaction.find(filter).sort({ transactionDate: -1 }).lean(),
  ]);

  return {
    summaryData: JSON.parse(JSON.stringify(summaryData)),
    platformBreakdown: JSON.parse(JSON.stringify(platformBreakdown)),
    dailyData: JSON.parse(JSON.stringify(dailyData)),
    allTransactions: JSON.parse(JSON.stringify(allTransactions)),
  };
}
