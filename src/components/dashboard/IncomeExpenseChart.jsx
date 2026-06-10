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

// Month abbreviations
const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/**
 * Transform raw MongoDB aggregate data into chart-friendly format
 * @param {Array} rawData - Data from MongoDB aggregation
 * @returns {Array} - Formatted data for Recharts
 */
function transformMonthlyData(rawData) {
  // Build a map of year-month to income/expense
  const map = {};

  rawData.forEach((item) => {
    const key = `${item._id.year}-${String(item._id.month).padStart(2, "0")}`;
    if (!map[key]) {
      map[key] = {
        month: MONTHS[item._id.month - 1],
        year: item._id.year,
        income: 0,
        expense: 0,
      };
    }
    map[key][item._id.type] = item.total;
  });

  // Sort by year and month, return last 6
  return Object.values(map)
    .sort((a, b) => {
      const keyA = `${a.year}-${MONTHS.indexOf(a.month)}`;
      const keyB = `${b.year}-${MONTHS.indexOf(b.month)}`;
      return keyA.localeCompare(keyB);
    })
    .slice(-6);
}

/**
 * Custom tooltip for bar chart
 */
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-lg text-sm">
      <p className="font-semibold text-slate-900 mb-2">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center gap-2 mb-1">
          <span
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: entry.fill }}
          />
          <span className="text-slate-600 capitalize">
            {entry.dataKey}:
          </span>
          <span className="font-medium text-slate-900">
            ৳{entry.value?.toLocaleString()}
          </span>
        </div>
      ))}
    </div>
  );
}

/**
 * Monthly Income vs Expense Bar Chart
 */
export default function IncomeExpenseChart({ monthlyData = [] }) {
  const chartData = transformMonthlyData(monthlyData);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Income vs Expense</CardTitle>
        <span className="text-xs text-slate-500">
          Last 6 months
        </span>
      </CardHeader>

      {chartData.length === 0 ? (
        <div className="h-56 flex items-center justify-center">
          <p className="text-slate-400 text-sm">No data available yet</p>
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <BarChart
            data={chartData}
            margin={{ top: 4, right: 4, left: -10, bottom: 0 }}
            barCategoryGap="25%"
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#e2e8f0"
              strokeOpacity={0.6}
              vertical={false}
            />
            <XAxis
              dataKey="month"
              tick={{ fontSize: 12, fill: "#94a3b8" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "#94a3b8" }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) =>
                v >= 1000 ? `৳${(v / 1000).toFixed(0)}k` : `৳${v}`
              }
            />
            <Tooltip content={<CustomTooltip />} cursor={{ opacity: 0.1 }} />
            <Legend
              wrapperStyle={{ fontSize: "12px", paddingTop: "12px" }}
              formatter={(value) => (
                <span className="text-slate-600 capitalize">
                  {value}
                </span>
              )}
            />
            <Bar
              dataKey="income"
              fill="#10b981"
              radius={[6, 6, 0, 0]}
              maxBarSize={40}
            />
            <Bar
              dataKey="expense"
              fill="#f43f5e"
              radius={[6, 6, 0, 0]}
              maxBarSize={40}
            />
          </BarChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
}
