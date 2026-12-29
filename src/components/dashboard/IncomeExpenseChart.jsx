"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";

const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

const FULL_MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/**
 * Build a complete 12-month chronological series ending at the current month
 * @param {Array} rawData - Aggregated monthly totals from MongoDB
 * @returns {Array} - 12 ordered entries for Recharts
 */
function buildLast12MonthsData(rawData = []) {
  const lookup = new Map();

  rawData.forEach((item) => {
    const year = item?._id?.year;
    const month = item?._id?.month;
    const type = item?._id?.type;
    if (!year || !month || !type) return;

    const key = `${year}-${String(month).padStart(2, "0")}`;
    if (!lookup.has(key)) {
      lookup.set(key, { income: 0, expense: 0 });
    }
    lookup.get(key)[type] = item.total || 0;
  });

  const now = new Date();
  const series = [];

  for (let i = 11; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const year = d.getFullYear();
    const monthIdx = d.getMonth();
    const monthNum = monthIdx + 1;
    const key = `${year}-${String(monthNum).padStart(2, "0")}`;
    const values = lookup.get(key) || { income: 0, expense: 0 };

    series.push({
      key,
      label: `${MONTHS[monthIdx]} '${String(year).slice(-2)}`,
      fullLabel: `${FULL_MONTHS[monthIdx]} ${year}`,
      income: values.income,
      expense: values.expense,
    });
  }

  return series;
}

/**
 * Custom tooltip for 12-month bar chart
 */
function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const fullLabel = payload[0]?.payload?.fullLabel || "";

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-lg text-sm">
      <p className="font-semibold text-slate-900 mb-2">{fullLabel}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center justify-between gap-4 mb-1 last:mb-0">
          <div className="flex items-center gap-2">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: entry.fill }}
            />
            <span className="text-slate-600 capitalize">{entry.dataKey}</span>
          </div>
          <span className="font-semibold text-slate-900 tabular-nums">
            ৳{Number(entry.value || 0).toLocaleString()}
          </span>
        </div>
      ))}
    </div>
  );
}

/**
 * Monthly Income vs Expense Bar Chart (Last 12 Months)
 */
export default function IncomeExpenseChart({ monthlyData = [] }) {
  const chartData = buildLast12MonthsData(monthlyData);
  const hasAnyData = monthlyData.length > 0;
  const rangeLabel =
    chartData.length >= 2
      ? `${chartData[0].label} to ${chartData[chartData.length - 1].label}`
      : "Last 12 months";

  return (
    <Card>
      <CardHeader className="flex-wrap gap-2">
        <div>
          <CardTitle>Income vs Expense</CardTitle>
          <p className="text-xs text-slate-600 mt-0.5">
            Monthly comparison across the last 12 months
          </p>
        </div>
        <span className="text-xs font-medium text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg">
          {rangeLabel}
        </span>
      </CardHeader>

      {!hasAnyData ? (
        <div className="h-72 flex items-center justify-center">
          <p className="text-slate-600 text-sm">No transaction data available for the last 12 months yet.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <div className="min-w-[560px] sm:min-w-0">
            <ResponsiveContainer width="100%" height={320}>
              <BarChart
                data={chartData}
                margin={{ top: 8, right: 8, left: -4, bottom: 0 }}
                barCategoryGap="22%"
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#e2e8f0"
                  strokeOpacity={0.8}
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 12, fill: "#475569" }}
                  axisLine={false}
                  tickLine={false}
                  interval={0}
                  angle={-15}
                  textAnchor="end"
                  height={46}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#475569" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) =>
                    v >= 1000 ? `৳${(v / 1000).toFixed(0)}k` : `৳${v}`
                  }
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: "#f1f5f9", opacity: 0.6 }} />
                <Legend
                  wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
                  formatter={(value) => (
                    <span className="text-slate-700 font-medium capitalize">
                      {value}
                    </span>
                  )}
                />
                <Bar
                  dataKey="income"
                  name="Income"
                  fill="#059669"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={28}
                />
                <Bar
                  dataKey="expense"
                  name="Expense"
                  fill="#e11d48"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={28}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </Card>
  );
}
