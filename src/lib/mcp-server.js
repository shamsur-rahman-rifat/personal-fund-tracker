import { createMcpHandler } from "mcp-handler";
import { z } from "zod";
import { PLATFORMS } from "@/constants";
import { authenticateApiKey } from "@/lib/api-key-service";
import { extractApiKeyFromRequest } from "@/lib/mcp";
import {
  createUserTransaction,
  deleteUserTransaction,
  getTransactionById,
  getUserDashboardSummary,
  getUserReportData,
  listTransactions,
  updateUserTransaction,
} from "@/lib/transactions-service";

async function defaultGetClerkClient() {
  const { clerkClient } = await import("@clerk/nextjs/server");
  return clerkClient();
}

const platformValues = PLATFORMS.map((p) => p.value);

function jsonResult(data, isError = false) {
  return {
    content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
    ...(isError ? { isError: true } : {}),
  };
}

function requireAuthenticatedUser(ctx) {
  const userId = ctx?.http?.authInfo?.extra?.userId;
  if (!userId || typeof userId !== "string") {
    return {
      errorResponse: jsonResult(
        {
          success: false,
          error: "Unauthorized: Valid MCP API key is required.",
        },
        true
      ),
    };
  }
  return { userId };
}

export const mcpCorsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
  "Access-Control-Allow-Headers":
    "Authorization, x-api-key, Content-Type, Mcp-Protocol-Version, Mcp-Method, Mcp-Name, Mcp-Session-Id",
  "Access-Control-Expose-Headers": "WWW-Authenticate, Mcp-Session-Id",
};

function unauthorizedResponse(error, message) {
  return Response.json(
    { error, message },
    {
      status: 401,
      headers: {
        ...mcpCorsHeaders,
        "WWW-Authenticate": `Bearer realm="FundTracker MCP", error="${error}"`,
      },
    }
  );
}

/**
 * Creates the stateless FundTracker MCP route handler with per-user API key authentication.
 * Each incoming HTTP request is served by a fresh McpServer/transport instance via `createMcpHandler`.
 */
export function createFundTrackerMcpRoute({
  verifyApiKey = authenticateApiKey,
  getClerkClient = defaultGetClerkClient,
  services = {
    listTransactions,
    getTransactionById,
    createUserTransaction,
    updateUserTransaction,
    deleteUserTransaction,
    getUserDashboardSummary,
    getUserReportData,
  },
} = {}) {
  const handler = createMcpHandler(
    (server) => {
      server.registerTool(
        "whoami",
        {
          title: "Who Am I",
          description:
            "Returns the authenticated user's ID, name, and primary email address.",
          inputSchema: z.object({}),
        },
        async (_args, ctx) => {
          const auth = requireAuthenticatedUser(ctx);
          if (auth.errorResponse) return auth.errorResponse;

          try {
            const client = await getClerkClient();
            const user = await client.users.getUser(auth.userId);
            return jsonResult({
              success: true,
              user: {
                id: user.id,
                firstName: user.firstName,
                lastName: user.lastName,
                fullName: user.fullName,
                email: user.emailAddresses?.[0]?.emailAddress || null,
              },
            });
          } catch (error) {
            return jsonResult(
              { success: false, error: error.message || "Failed to fetch user" },
              true
            );
          }
        }
      );

      server.registerTool(
        "list_platforms",
        {
          title: "List Payment Platforms",
          description:
            "Returns the supported payment platforms/methods available in FundTracker.",
          inputSchema: z.object({}),
        },
        async (_args, ctx) => {
          const auth = requireAuthenticatedUser(ctx);
          if (auth.errorResponse) return auth.errorResponse;

          return jsonResult({
            success: true,
            platforms: PLATFORMS,
          });
        }
      );

      server.registerTool(
        "list_transactions",
        {
          title: "List Transactions",
          description:
            "List transactions for the authenticated user with optional filtering by date range, type, platform, search text, sorting, and pagination (mirrors GET /api/transactions).",
          inputSchema: z.object({
            startDate: z
              .string()
              .optional()
              .describe("Start date filter (YYYY-MM-DD or ISO date string)"),
            endDate: z
              .string()
              .optional()
              .describe("End date filter (YYYY-MM-DD or ISO date string)"),
            type: z
              .enum(["income", "expense"])
              .optional()
              .describe("Filter by transaction type: 'income' or 'expense'"),
            platform: z
              .string()
              .optional()
              .describe(
                `Filter by payment platform (${platformValues.join(", ")})`
              ),
            search: z
              .string()
              .optional()
              .describe("Case-insensitive search across note and platform"),
            page: z
              .number()
              .int()
              .min(1)
              .optional()
              .describe("Page number for pagination (1-based)"),
            limit: z
              .number()
              .int()
              .min(1)
              .max(100)
              .optional()
              .describe("Items per page (1-100)"),
            sortBy: z
              .enum([
                "transactionDate",
                "amount",
                "createdAt",
                "platform",
                "type",
              ])
              .optional()
              .describe("Field to sort by (default: transactionDate)"),
            sortOrder: z
              .enum(["asc", "desc"])
              .optional()
              .describe("Sort direction (default: desc)"),
          }),
        },
        async (args, ctx) => {
          const auth = requireAuthenticatedUser(ctx);
          if (auth.errorResponse) return auth.errorResponse;

          try {
            const result = await services.listTransactions(auth.userId, args);
            return jsonResult({
              success: true,
              data: result.transactions,
              count: result.count,
              totalCount: result.totalCount,
              ...(result.currentPage !== undefined
                ? {
                    currentPage: result.currentPage,
                    totalPages: result.totalPages,
                  }
                : {}),
            });
          } catch (error) {
            return jsonResult(
              {
                success: false,
                error: error.message || "Failed to list transactions",
              },
              true
            );
          }
        }
      );

      server.registerTool(
        "get_transaction",
        {
          title: "Get Transaction",
          description:
            "Fetch a single transaction by its ID for the authenticated user (mirrors GET /api/transactions/[id]).",
          inputSchema: z.object({
            id: z.string().min(1).describe("MongoDB ObjectId of the transaction"),
          }),
        },
        async ({ id }, ctx) => {
          const auth = requireAuthenticatedUser(ctx);
          if (auth.errorResponse) return auth.errorResponse;

          try {
            const result = await services.getTransactionById(auth.userId, id);
            if (result.error) {
              return jsonResult({ success: false, error: result.error }, true);
            }
            return jsonResult({ success: true, data: result.transaction });
          } catch (error) {
            return jsonResult(
              {
                success: false,
                error: error.message || "Failed to get transaction",
              },
              true
            );
          }
        }
      );

      server.registerTool(
        "create_transaction",
        {
          title: "Create Transaction",
          description:
            "Create a new income or expense transaction for the authenticated user (mirrors POST /api/transactions).",
          inputSchema: z.object({
            type: z
              .enum(["income", "expense"])
              .describe("Transaction type: 'income' or 'expense'"),
            amount: z
              .number()
              .positive()
              .describe("Transaction amount in BDT (must be greater than 0)"),
            platform: z
              .string()
              .min(1)
              .describe(
                `Payment platform/method (e.g. ${platformValues.join(", ")})`
              ),
            transactionDate: z
              .string()
              .min(1)
              .describe("Date of the transaction (YYYY-MM-DD or ISO date string)"),
            note: z
              .string()
              .max(500)
              .optional()
              .describe("Optional description or note (max 500 characters)"),
          }),
        },
        async (args, ctx) => {
          const auth = requireAuthenticatedUser(ctx);
          if (auth.errorResponse) return auth.errorResponse;

          try {
            const parsedDate = new Date(args.transactionDate);
            if (isNaN(parsedDate.getTime())) {
              return jsonResult(
                { success: false, error: "Invalid transactionDate" },
                true
              );
            }

            const transaction = await services.createUserTransaction(
              auth.userId,
              args
            );
            return jsonResult({
              success: true,
              data: transaction,
              message: "Transaction created successfully",
            });
          } catch (error) {
            return jsonResult(
              {
                success: false,
                error: error.message || "Failed to create transaction",
              },
              true
            );
          }
        }
      );

      server.registerTool(
        "update_transaction",
        {
          title: "Update Transaction",
          description:
            "Update an existing transaction owned by the authenticated user (mirrors PUT /api/transactions/[id]).",
          inputSchema: z.object({
            id: z.string().min(1).describe("MongoDB ObjectId of the transaction"),
            type: z
              .enum(["income", "expense"])
              .optional()
              .describe("Updated transaction type: 'income' or 'expense'"),
            amount: z
              .number()
              .positive()
              .optional()
              .describe("Updated amount in BDT (must be greater than 0)"),
            platform: z
              .string()
              .min(1)
              .optional()
              .describe(
                `Updated payment platform (e.g. ${platformValues.join(", ")})`
              ),
            transactionDate: z
              .string()
              .optional()
              .describe("Updated transaction date (YYYY-MM-DD or ISO string)"),
            note: z
              .string()
              .max(500)
              .optional()
              .describe("Updated note (max 500 characters)"),
          }),
        },
        async ({ id, ...fields }, ctx) => {
          const auth = requireAuthenticatedUser(ctx);
          if (auth.errorResponse) return auth.errorResponse;

          try {
            if (fields.transactionDate !== undefined) {
              const parsedDate = new Date(fields.transactionDate);
              if (isNaN(parsedDate.getTime())) {
                return jsonResult(
                  { success: false, error: "Invalid transactionDate" },
                  true
                );
              }
            }

            const result = await services.updateUserTransaction(
              auth.userId,
              id,
              fields
            );
            if (result.error) {
              return jsonResult({ success: false, error: result.error }, true);
            }
            return jsonResult({
              success: true,
              data: result.transaction,
              message: "Transaction updated successfully",
            });
          } catch (error) {
            return jsonResult(
              {
                success: false,
                error: error.message || "Failed to update transaction",
              },
              true
            );
          }
        }
      );

      server.registerTool(
        "delete_transaction",
        {
          title: "Delete Transaction",
          description:
            "Delete a transaction owned by the authenticated user (mirrors DELETE /api/transactions/[id]).",
          inputSchema: z.object({
            id: z.string().min(1).describe("MongoDB ObjectId of the transaction"),
          }),
        },
        async ({ id }, ctx) => {
          const auth = requireAuthenticatedUser(ctx);
          if (auth.errorResponse) return auth.errorResponse;

          try {
            const result = await services.deleteUserTransaction(auth.userId, id);
            if (result.error) {
              return jsonResult({ success: false, error: result.error }, true);
            }
            return jsonResult({
              success: true,
              message: "Transaction deleted successfully",
            });
          } catch (error) {
            return jsonResult(
              {
                success: false,
                error: error.message || "Failed to delete transaction",
              },
              true
            );
          }
        }
      );

      server.registerTool(
        "get_dashboard_summary",
        {
          title: "Get Dashboard Summary",
          description:
            "Get total income, total expense, available fund balance, recent 10 transactions, 6-month monthly breakdown, and platform totals for the authenticated user.",
          inputSchema: z.object({}),
        },
        async (_args, ctx) => {
          const auth = requireAuthenticatedUser(ctx);
          if (auth.errorResponse) return auth.errorResponse;

          try {
            const summary = await services.getUserDashboardSummary(auth.userId);
            return jsonResult({ success: true, data: summary });
          } catch (error) {
            return jsonResult(
              {
                success: false,
                error: error.message || "Failed to fetch dashboard summary",
              },
              true
            );
          }
        }
      );

      server.registerTool(
        "get_report",
        {
          title: "Get Financial Report",
          description:
            "Get aggregated income/expense summary, platform breakdown, and daily trend data for an optional date range for the authenticated user.",
          inputSchema: z.object({
            startDate: z
              .string()
              .optional()
              .describe("Report start date (YYYY-MM-DD or ISO date string)"),
            endDate: z
              .string()
              .optional()
              .describe("Report end date (YYYY-MM-DD or ISO date string)"),
          }),
        },
        async (args, ctx) => {
          const auth = requireAuthenticatedUser(ctx);
          if (auth.errorResponse) return auth.errorResponse;

          try {
            const report = await services.getUserReportData(auth.userId, args);
            return jsonResult({ success: true, data: report });
          } catch (error) {
            return jsonResult(
              {
                success: false,
                error: error.message || "Failed to fetch report data",
              },
              true
            );
          }
        }
      );
    },
    {
      serverInfo: {
        name: "fund-tracker-mcp",
        version: "1.0.0",
      },
    }
  );

  return async function apiKeyAuthedHandler(req) {
    const rawKey = extractApiKeyFromRequest(req);
    if (!rawKey) {
      return unauthorizedResponse(
        "missing_api_key",
        "API key required. Send Authorization: Bearer <api_key> or x-api-key header."
      );
    }

    const authResult = await verifyApiKey(rawKey, req);
    if (!authResult?.userId) {
      return unauthorizedResponse(
        "invalid_api_key",
        "Invalid or revoked MCP API key."
      );
    }

    req.auth = {
      token: rawKey,
      clientId: authResult.keyId || authResult.userId,
      scopes: ["mcp:full"],
      extra: {
        userId: authResult.userId,
        keyPrefix: authResult.keyPrefix || null,
      },
    };

    const response = await handler(req);
    const headers = new Headers(response.headers);
    for (const [name, value] of Object.entries(mcpCorsHeaders)) {
      headers.set(name, value);
    }
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers,
    });
  };
}
