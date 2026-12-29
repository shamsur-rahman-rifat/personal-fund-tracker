import { jsonSchema } from "@/lib/mcp/jsonSchema";
import { defineTool } from "@/lib/mcp/registry";
import * as transactionsService from "@/lib/services/transactions";

const transactionProperties = {
  type: { type: "string", enum: ["income", "expense"], description: "income or expense" },
  amount: { type: "number", exclusiveMinimum: 0, description: "Amount in BDT, greater than 0" },
  platform: {
    type: "string",
    minLength: 1,
    maxLength: 50,
    description: "Platform/method name, e.g. bKash, Cash",
  },
  transactionDate: { type: "string", description: "Transaction date, ISO 8601 (e.g. 2026-12-29)" },
  note: { type: "string", maxLength: 500, description: "Optional note, max 500 characters" },
};
const transactionRequired = ["type", "amount", "platform", "transactionDate"];

export function registerTransactionTools(server) {
  defineTool(
    server,
    "create_transaction",
    {
      title: "Create transaction",
      description: "Create a new income or expense transaction for the caller's own account.",
      inputSchema: jsonSchema(transactionProperties, transactionRequired),
      annotations: { readOnlyHint: false, idempotentHint: false },
    },
    (ownerId, args) => transactionsService.createTransaction(ownerId, args)
  );

  defineTool(
    server,
    "update_transaction",
    {
      title: "Update transaction",
      description: "Update a transaction the caller owns, replacing all of its fields.",
      inputSchema: jsonSchema(
        { id: { type: "string", description: "Transaction id" }, ...transactionProperties },
        ["id", ...transactionRequired]
      ),
      annotations: { readOnlyHint: false, idempotentHint: true },
    },
    (ownerId, { id, ...rest }) => transactionsService.updateTransaction(ownerId, id, rest)
  );

  defineTool(
    server,
    "get_transaction",
    {
      title: "Get transaction",
      description: "Fetch a single transaction the caller owns, by id.",
      inputSchema: jsonSchema({ id: { type: "string", description: "Transaction id" } }, ["id"]),
      annotations: { readOnlyHint: true, idempotentHint: true },
    },
    (ownerId, { id }) => transactionsService.getTransaction(ownerId, id)
  );

  defineTool(
    server,
    "list_transactions",
    {
      title: "List transactions",
      description:
        "List/search/filter the caller's own transactions, paginated at 10 per page — the same filters as the Transactions page.",
      inputSchema: jsonSchema({
        page: { type: "integer", minimum: 1, description: "Page number, default 1" },
        type: { type: "string", enum: ["income", "expense"] },
        platform: { type: "string" },
        search: { type: "string", description: "Matches note or platform, case-insensitive" },
        startDate: { type: "string" },
        endDate: { type: "string" },
        sortBy: { type: "string", enum: ["transactionDate", "amount", "createdAt"] },
        sortOrder: { type: "string", enum: ["asc", "desc"] },
      }),
      annotations: { readOnlyHint: true, idempotentHint: true },
    },
    (ownerId, args) => transactionsService.listTransactions(ownerId, args)
  );

  defineTool(
    server,
    "get_dashboard_summary",
    {
      title: "Get dashboard summary",
      description:
        "Totals, available fund, recent transactions, and chart data for the caller's dashboard — same data the Dashboard page shows.",
      inputSchema: jsonSchema({}),
      annotations: { readOnlyHint: true, idempotentHint: true },
    },
    (ownerId) => transactionsService.getDashboardSummary(ownerId)
  );

  defineTool(
    server,
    "get_report",
    {
      title: "Get report",
      description:
        "Summary totals, platform breakdown, and daily trend for a date range — same data the Reports page shows.",
      inputSchema: jsonSchema({
        startDate: { type: "string", description: "ISO date, inclusive" },
        endDate: { type: "string", description: "ISO date, inclusive" },
      }),
      annotations: { readOnlyHint: true, idempotentHint: true },
    },
    (ownerId, args) => transactionsService.getReport(ownerId, args)
  );
}
