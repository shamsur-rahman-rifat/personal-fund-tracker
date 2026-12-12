"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import connectDB from "@/lib/mongodb";
import Transaction from "@/models/Transaction";

/**
 * Helper: Get authenticated user's Clerk ID
 * Throws if not authenticated
 */
async function getAuthenticatedUserId() {
  const { userId } = await auth();
  if (!userId) {
    throw new Error("Authentication required. Please sign in.");
  }
  return userId;
}

/**
 * Helper: Verify a transaction belongs to the current user
 * Prevents accessing other users' data
 */
async function verifyOwnership(transactionId, clerkId) {
  const transaction = await Transaction.findById(transactionId);
  if (!transaction) {
    throw new Error("Transaction not found");
  }
  if (transaction.clerkId !== clerkId) {
    throw new Error("Unauthorized: This transaction doesn't belong to you");
  }
  return transaction;
}

/**
 * Create a new transaction
 * @param {object} formData - Validated transaction form data
 */
export async function createTransaction(formData) {
  try {
    const clerkId = await getAuthenticatedUserId();
    await connectDB();

    const transaction = await Transaction.create({
      clerkId,
      type: formData.type,
      amount: parseFloat(formData.amount),
      platform: formData.platform,
      note: formData.note || "",
      transactionDate: new Date(formData.transactionDate),
    });

    revalidatePath("/dashboard");
    revalidatePath("/transactions");
    revalidatePath("/reports");

    return {
      success: true,
      message: "Transaction created successfully",
      data: JSON.parse(JSON.stringify(transaction)),
    };
  } catch (error) {
    console.error("Create transaction error:", error);
    return {
      success: false,
      message: error.message || "Failed to create transaction",
    };
  }
}

/**
 * Update an existing transaction
 * @param {string} transactionId - MongoDB _id of the transaction
 * @param {object} formData - Updated transaction data
 */
export async function updateTransaction(transactionId, formData) {
  try {
    const clerkId = await getAuthenticatedUserId();
    await connectDB();

    // Verify ownership before updating
    await verifyOwnership(transactionId, clerkId);

    const updated = await Transaction.findByIdAndUpdate(
      transactionId,
      {
        type: formData.type,
        amount: parseFloat(formData.amount),
        platform: formData.platform,
        note: formData.note || "",
        transactionDate: new Date(formData.transactionDate),
      },
      { new: true, runValidators: true }
    );

    revalidatePath("/dashboard");
    revalidatePath("/transactions");
    revalidatePath("/reports");

    return {
      success: true,
      message: "Transaction updated successfully",
      data: JSON.parse(JSON.stringify(updated)),
    };
  } catch (error) {
    console.error("Update transaction error:", error);
    return {
      success: false,
      message: error.message || "Failed to update transaction",
    };
  }
}

/**
 * Delete a transaction
 * @param {string} transactionId - MongoDB _id of the transaction
 */
export async function deleteTransaction(transactionId) {
  try {
    const clerkId = await getAuthenticatedUserId();
    await connectDB();

    // Verify ownership before deleting
    await verifyOwnership(transactionId, clerkId);

    await Transaction.findByIdAndDelete(transactionId);

    revalidatePath("/dashboard");
    revalidatePath("/transactions");
    revalidatePath("/reports");

    return {
      success: true,
      message: "Transaction deleted successfully",
    };
  } catch (error) {
    console.error("Delete transaction error:", error);
    return {
      success: false,
      message: error.message || "Failed to delete transaction",
    };
  }
}

/**
 * Get dashboard summary data
 * Calculates totals and fetches recent transactions
 */
export async function getDashboardData() {
  try {
    const clerkId = await getAuthenticatedUserId();
    await connectDB();

    // Aggregate totals in a single query for efficiency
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

    // Get recent 10 transactions
    const recentTransactions = await Transaction.find({ clerkId })
      .sort({ transactionDate: -1 })
      .limit(10)
      .lean();

    // Monthly data for bar chart (last 12 months including current month)
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setDate(1);
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11);
    twelveMonthsAgo.setHours(0, 0, 0, 0);

    const monthlyData = await Transaction.aggregate([
      {
        $match: {
          clerkId,
          transactionDate: { $gte: twelveMonthsAgo },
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
    ]);

    // Platform distribution for pie chart
    const platformData = await Transaction.aggregate([
      { $match: { clerkId } },
      {
        $group: {
          _id: "$platform",
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
    ]);

    // Fund trend (cumulative balance over time)
    const allTransactions = await Transaction.find({ clerkId })
      .sort({ transactionDate: 1 })
      .select("type amount transactionDate")
      .lean();

    return {
      success: true,
      data: {
        totalIncome: incomeData.total,
        totalExpense: expenseData.total,
        availableFund: incomeData.total - expenseData.total,
        totalTransactions: incomeData.count + expenseData.count,
        recentTransactions: JSON.parse(JSON.stringify(recentTransactions)),
        monthlyData: JSON.parse(JSON.stringify(monthlyData)),
        platformData: JSON.parse(JSON.stringify(platformData)),
        allTransactions: JSON.parse(JSON.stringify(allTransactions)),
      },
    };
  } catch (error) {
    console.error("Get dashboard data error:", error);
    return {
      success: false,
      message: error.message || "Failed to fetch dashboard data",
    };
  }
}

/**
 * Get paginated transactions with filtering and sorting
 * @param {object} params - Search params from URL
 */
export async function getTransactions({
  page = 1,
  type = "",
  platform = "",
  search = "",
  startDate = "",
  endDate = "",
  sortBy = "transactionDate",
  sortOrder = "desc",
} = {}) {
  try {
    const clerkId = await getAuthenticatedUserId();
    await connectDB();

    const limit = 10;
    const skip = (parseInt(page) - 1) * limit;

    // Build dynamic query filter
    const filter = { clerkId };

    if (type && ["income", "expense"].includes(type)) {
      filter.type = type;
    }

    if (platform) {
      filter.platform = platform;
    }

    if (search) {
      filter.$or = [
        { note: { $regex: search, $options: "i" } },
        { platform: { $regex: search, $options: "i" } },
      ];
    }

    if (startDate || endDate) {
      filter.transactionDate = {};
      if (startDate) {
        filter.transactionDate.$gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.transactionDate.$lte = end;
      }
    }

    const sort = {};
    sort[sortBy] = sortOrder === "asc" ? 1 : -1;

    const [transactions, totalCount] = await Promise.all([
      Transaction.find(filter).sort(sort).skip(skip).limit(limit).lean(),
      Transaction.countDocuments(filter),
    ]);

    return {
      success: true,
      data: {
        transactions: JSON.parse(JSON.stringify(transactions)),
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
        currentPage: parseInt(page),
      },
    };
  } catch (error) {
    console.error("Get transactions error:", error);
    return {
      success: false,
      message: error.message || "Failed to fetch transactions",
    };
  }
}

/**
 * Get report data for a specific date range
 * @param {object} params - Date range parameters
 */
export async function getReportData({ startDate, endDate } = {}) {
  try {
    const clerkId = await getAuthenticatedUserId();
    await connectDB();

    const filter = { clerkId };

    if (startDate || endDate) {
      filter.transactionDate = {};
      if (startDate) filter.transactionDate.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.transactionDate.$lte = end;
      }
    }

    const [summaryData, platformBreakdown, dailyData, allTransactions] =
      await Promise.all([
        // Summary totals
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

        // Platform breakdown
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

        // Daily data for trend chart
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

        // All transactions for export
        Transaction.find(filter)
          .sort({ transactionDate: -1 })
          .lean(),
      ]);

    return {
      success: true,
      data: {
        summaryData: JSON.parse(JSON.stringify(summaryData)),
        platformBreakdown: JSON.parse(JSON.stringify(platformBreakdown)),
        dailyData: JSON.parse(JSON.stringify(dailyData)),
        allTransactions: JSON.parse(JSON.stringify(allTransactions)),
      },
    };
  } catch (error) {
    console.error("Get report data error:", error);
    return {
      success: false,
      message: error.message || "Failed to fetch report data",
    };
  }
}
