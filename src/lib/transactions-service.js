import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import Transaction from "@/models/Transaction";

function assertClerkId(clerkId) {
  if (!clerkId || typeof clerkId !== "string") {
    const err = new Error("Unauthorized");
    err.status = 401;
    throw err;
  }
}

function assertValidObjectId(id) {
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    const err = new Error("Invalid transaction ID");
    err.status = 400;
    throw err;
  }
}

function buildDateRangeFilter(startDate, endDate) {
  if (!startDate && !endDate) return undefined;
  const range = {};
  if (startDate) {
    const start = new Date(startDate);
    if (isNaN(start.getTime())) {
      const err = new Error("Invalid startDate");
      err.status = 400;
      throw err;
    }
    range.$gte = start;
  }
  if (endDate) {
    const end = new Date(endDate);
    if (isNaN(end.getTime())) {
      const err = new Error("Invalid endDate");
      err.status = 400;
      throw err;
    }
    end.setHours(23, 59, 59, 999);
    range.$lte = end;
  }
  return range;
}

/**
 * Verify that a transaction exists and belongs to the given Clerk user.
 */
async function verifyOwnership(transactionId, clerkId) {
  assertClerkId(clerkId);
  assertValidObjectId(transactionId);

  const transaction = await Transaction.findById(transactionId);
  if (!transaction) {
    return { error: "Transaction not found", status: 404 };
  }
  if (transaction.clerkId !== clerkId) {
    return { error: "Unauthorized access", status: 403 };
  }
  return { transaction };
}

/**
 * List transactions for a specific Clerk user with optional filters and pagination.
 */
export async function listTransactions(
  clerkId,
  {
    startDate,
    endDate,
    type,
    platform,
    search,
    page,
    limit,
    sortBy = "transactionDate",
    sortOrder = "desc",
  } = {}
) {
  assertClerkId(clerkId);
  await connectDB();

  const filter = { clerkId };
  if (type) filter.type = type;
  if (platform) filter.platform = platform;

  if (search) {
    filter.$or = [
      { note: { $regex: search, $options: "i" } },
      { platform: { $regex: search, $options: "i" } },
    ];
  }

  const dateRange = buildDateRangeFilter(startDate, endDate);
  if (dateRange) {
    filter.transactionDate = dateRange;
  }

  const allowedSortFields = new Set([
    "transactionDate",
    "amount",
    "createdAt",
    "platform",
    "type",
  ]);
  const safeSortBy = allowedSortFields.has(sortBy) ? sortBy : "transactionDate";
  const sort = { [safeSortBy]: sortOrder === "asc" ? 1 : -1 };

  let query = Transaction.find(filter).sort(sort);

  const hasPagination = page !== undefined || limit !== undefined;
  const pageNum = Math.max(1, parseInt(page || 1, 10) || 1);
  const limitNum = limit !== undefined ? Math.min(100, Math.max(1, parseInt(limit, 10) || 10)) : null;

  if (hasPagination && limitNum) {
    query = query.skip((pageNum - 1) * limitNum).limit(limitNum);
  }

  const [transactions, totalCount] = await Promise.all([
    query.lean(),
    Transaction.countDocuments(filter),
  ]);

  return {
    transactions: JSON.parse(JSON.stringify(transactions)),
    count: transactions.length,
    totalCount,
    ...(hasPagination && limitNum
      ? {
          currentPage: pageNum,
          totalPages: Math.ceil(totalCount / limitNum),
        }
      : {}),
  };
}

/**
 * Fetch a single transaction owned by the Clerk user.
 */
export async function getTransactionById(clerkId, transactionId) {
  assertClerkId(clerkId);
  await connectDB();
  const result = await verifyOwnership(transactionId, clerkId);
  if (result.error) return result;
  return { transaction: JSON.parse(JSON.stringify(result.transaction)) };
}

/**
 * Create a new transaction owned by the Clerk user.
 */
export async function createUserTransaction(clerkId, data) {
  assertClerkId(clerkId);
  await connectDB();

  const transaction = await Transaction.create({
    clerkId,
    type: data.type,
    amount: parseFloat(data.amount),
    platform: data.platform,
    note: data.note || "",
    transactionDate: new Date(data.transactionDate),
  });

  return JSON.parse(JSON.stringify(transaction));
}

/**
 * Update an existing transaction owned by the Clerk user.
 */
export async function updateUserTransaction(clerkId, transactionId, data) {
  assertClerkId(clerkId);
  await connectDB();

  const ownership = await verifyOwnership(transactionId, clerkId);
  if (ownership.error) return ownership;

  const updateFields = {};
  if (data.type !== undefined) updateFields.type = data.type;
  if (data.amount !== undefined) updateFields.amount = parseFloat(data.amount);
  if (data.platform !== undefined) updateFields.platform = data.platform;
  if (data.note !== undefined) updateFields.note = data.note || "";
  if (data.transactionDate !== undefined) {
    updateFields.transactionDate = new Date(data.transactionDate);
  }

  const updated = await Transaction.findByIdAndUpdate(
    transactionId,
    updateFields,
    { new: true, runValidators: true }
  );

  return { transaction: JSON.parse(JSON.stringify(updated)) };
}

/**
 * Delete a transaction owned by the Clerk user.
 */
export async function deleteUserTransaction(clerkId, transactionId) {
  assertClerkId(clerkId);
  await connectDB();

  const ownership = await verifyOwnership(transactionId, clerkId);
  if (ownership.error) return ownership;

  await Transaction.findByIdAndDelete(transactionId);
  return { deleted: true };
}

/**
 * Get dashboard summary (totals, recent transactions, monthly & platform breakdown) for the Clerk user.
 */
export async function getUserDashboardSummary(clerkId) {
  assertClerkId(clerkId);
  await connectDB();

  const totals = await Transaction.aggregate([
    { $match: { clerkId } },
    {
      $group: {
        _id: "$type",
        total: { $sum: "$amount" },
        count: { $sum: 1 },
      },
    },
  ]);

  const incomeData = totals.find((t) => t._id === "income") || {
    total: 0,
    count: 0,
  };
  const expenseData = totals.find((t) => t._id === "expense") || {
    total: 0,
    count: 0,
  };

  const recentTransactions = await Transaction.find({ clerkId })
    .sort({ transactionDate: -1 })
    .limit(10)
    .lean();

  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const [monthlyData, platformData] = await Promise.all([
    Transaction.aggregate([
      {
        $match: {
          clerkId,
          transactionDate: { $gte: sixMonthsAgo },
        },
      },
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
    ]),
    Transaction.aggregate([
      { $match: { clerkId } },
      {
        $group: {
          _id: "$platform",
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
    ]),
  ]);

  return {
    totalIncome: incomeData.total,
    totalExpense: expenseData.total,
    availableFund: incomeData.total - expenseData.total,
    totalTransactions: incomeData.count + expenseData.count,
    recentTransactions: JSON.parse(JSON.stringify(recentTransactions)),
    monthlyData: JSON.parse(JSON.stringify(monthlyData)),
    platformData: JSON.parse(JSON.stringify(platformData)),
  };
}

/**
 * Get financial report data for a date range, strictly scoped to the Clerk user.
 */
export async function getUserReportData(clerkId, { startDate, endDate } = {}) {
  assertClerkId(clerkId);
  await connectDB();

  const filter = { clerkId };
  const dateRange = buildDateRangeFilter(startDate, endDate);
  if (dateRange) {
    filter.transactionDate = dateRange;
  }

  const [summaryData, platformBreakdown, dailyData] = await Promise.all([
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
            date: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$transactionDate",
              },
            },
            type: "$type",
          },
          total: { $sum: "$amount" },
        },
      },
      { $sort: { "_id.date": 1 } },
    ]),
  ]);

  return {
    summaryData: JSON.parse(JSON.stringify(summaryData)),
    platformBreakdown: JSON.parse(JSON.stringify(platformBreakdown)),
    dailyData: JSON.parse(JSON.stringify(dailyData)),
  };
}
