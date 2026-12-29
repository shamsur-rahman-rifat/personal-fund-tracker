"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import * as transactionsService from "@/lib/services/transactions";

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

function revalidateTransactionPaths() {
  revalidatePath("/dashboard");
  revalidatePath("/transactions");
  revalidatePath("/reports");
}

/**
 * Create a new transaction
 * @param {object} formData - Validated transaction form data
 */
export async function createTransaction(formData) {
  try {
    const clerkId = await getAuthenticatedUserId();
    const transaction = await transactionsService.createTransaction(clerkId, {
      type: formData.type,
      amount: parseFloat(formData.amount),
      platform: formData.platform,
      note: formData.note || "",
      transactionDate: formData.transactionDate,
    });

    revalidateTransactionPaths();

    return {
      success: true,
      message: "Transaction created successfully",
      data: transaction,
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
    const updated = await transactionsService.updateTransaction(clerkId, transactionId, {
      type: formData.type,
      amount: parseFloat(formData.amount),
      platform: formData.platform,
      note: formData.note || "",
      transactionDate: formData.transactionDate,
    });

    revalidateTransactionPaths();

    return {
      success: true,
      message: "Transaction updated successfully",
      data: updated,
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
    await transactionsService.deleteTransaction(clerkId, transactionId);

    revalidateTransactionPaths();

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
    const data = await transactionsService.getDashboardSummary(clerkId);
    return { success: true, data };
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
export async function getTransactions(params = {}) {
  try {
    const clerkId = await getAuthenticatedUserId();
    const data = await transactionsService.listTransactions(clerkId, params);
    return { success: true, data };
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
export async function getReportData(params = {}) {
  try {
    const clerkId = await getAuthenticatedUserId();
    const data = await transactionsService.getReport(clerkId, params);
    return { success: true, data };
  } catch (error) {
    console.error("Get report data error:", error);
    return {
      success: false,
      message: error.message || "Failed to fetch report data",
    };
  }
}
