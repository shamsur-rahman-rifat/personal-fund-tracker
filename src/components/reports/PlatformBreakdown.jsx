import { formatCurrency } from "@/utils/formatters";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { CHART_COLORS } from "@/constants";

/**
 * Platform breakdown table showing income/expense per platform
 */
export default function PlatformBreakdown({ platformBreakdown = [], platforms = [] }) {
  const platformMap = new Map(platforms.map((p) => [p.value, p]));

  // Group by platform
  const grouped = {};
  platformBreakdown.forEach((item) => {
    const platform = item._id.platform;
    if (!grouped[platform]) {
      grouped[platform] = { platform, income: 0, expense: 0, count: 0 };
    }
    grouped[platform][item._id.type] += item.total;
    grouped[platform].count += item.count;
  });

  const rows = Object.values(grouped).sort(
    (a, b) => b.income + b.expense - (a.income + a.expense)
  );

  return (
    <Card className="p-0 overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-100">
        <CardTitle>Platform Breakdown</CardTitle>
      </div>

      {rows.length === 0 ? (
        <div className="py-10 text-center">
          <p className="text-slate-400 text-sm">No data for selected period</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50">
                <th className="table-th">Platform</th>
                <th className="table-th text-right">Income</th>
                <th className="table-th text-right">Expense</th>
                <th className="table-th text-right">Net</th>
                <th className="table-th text-right">Transactions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row, i) => {
                const net = row.income - row.expense;
                const meta = platformMap.get(row.platform);
                return (
                  <tr
                    key={row.platform}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="table-td">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{
                            backgroundColor:
                              meta?.color || CHART_COLORS[i % CHART_COLORS.length],
                          }}
                        />
                        <span className="font-medium text-slate-900">
                          {meta?.icon ? `${meta.icon} ` : ""}
                          {meta?.label || row.platform}
                        </span>
                      </div>
                    </td>
                    <td className="table-td text-right text-emerald-600 font-medium">
                      {formatCurrency(row.income)}
                    </td>
                    <td className="table-td text-right text-rose-600 font-medium">
                      {formatCurrency(row.expense)}
                    </td>
                    <td
                      className={`table-td text-right font-semibold ${net >= 0 ? "text-teal-600" : "text-amber-600"}`}
                    >
                      {net >= 0 ? "+" : ""}
                      {formatCurrency(net)}
                    </td>
                    <td className="table-td text-right text-slate-500">
                      {row.count}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
