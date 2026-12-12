import { Suspense } from "react";
import { getTransactions } from "@/actions/transactions";
import { getUserPlatforms } from "@/actions/platforms";
import TransactionTable from "@/components/transactions/TransactionTable";
import TransactionFilters from "@/components/transactions/TransactionFilters";
import Pagination from "@/components/transactions/Pagination";
import AddTransactionButton from "@/components/transactions/AddTransactionButton";
import { TableSkeleton } from "@/components/ui/SkeletonLoader";

export const metadata = {
  title: "Transactions",
};

export const dynamic = "force-dynamic";

/**
 * Transactions Page (Server Component)
 *
 * Uses Next.js 15 searchParams for URL-based filtering
 * Route: /transactions?type=income&platform=bKash&page=2
 */
export default async function TransactionsPage({ searchParams }) {
  // Await searchParams per Next.js 15 requirement
  const params = await searchParams;

  const page = params?.page || "1";
  const type = params?.type || "";
  const platform = params?.platform || "";
  const search = params?.search || "";
  const startDate = params?.startDate || "";
  const endDate = params?.endDate || "";
  const sortBy = params?.sortBy || "transactionDate";
  const sortOrder = params?.sortOrder || "desc";

  const [result, platformsResult] = await Promise.all([
    getTransactions({
      page,
      type,
      platform,
      search,
      startDate,
      endDate,
      sortBy,
      sortOrder,
    }),
    getUserPlatforms(),
  ]);

  const platforms = platformsResult.data || [];
  const { transactions = [], totalCount = 0, totalPages = 0, currentPage = 1 } =
    result.data || {};

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Transactions
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            {totalCount > 0
              ? `${totalCount} transaction${totalCount !== 1 ? "s" : ""} total`
              : "No transactions found"}
          </p>
        </div>
        <AddTransactionButton platforms={platforms} />
      </div>

      {/* Filters - client component for URL manipulation */}
      <Suspense>
        <TransactionFilters platforms={platforms} />
      </Suspense>

      {/* Transaction table */}
      {result.success ? (
        <>
          <Suspense fallback={<TableSkeleton />}>
            <TransactionTable transactions={transactions} platforms={platforms} />
          </Suspense>

          {/* Pagination */}
          {totalPages > 1 && (
            <Suspense>
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalCount={totalCount}
              />
            </Suspense>
          )}
        </>
      ) : (
        <div className="card p-8 text-center">
          <p className="text-rose-500 font-medium">
            Failed to load transactions
          </p>
          <p className="text-slate-500 text-sm mt-1">{result.message}</p>
        </div>
      )}
    </div>
  );
}
