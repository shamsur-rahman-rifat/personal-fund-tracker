"use client";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { CHART_COLORS } from "@/constants";

/**
 * Custom tooltip for pie chart
 */
function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0];

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-lg text-sm">
      <p className="font-semibold text-slate-900">
        {item.name}
      </p>
      <p className="text-slate-600 mt-1">
        Amount:{" "}
        <span className="font-medium text-slate-900">
          ৳{item.value?.toLocaleString()}
        </span>
      </p>
      <p className="text-slate-600">
        Share:{" "}
        <span className="font-medium text-slate-900">
          {item.payload.percentage}%
        </span>
      </p>
    </div>
  );
}

/**
 * Custom legend renderer
 */
function CustomLegend({ payload }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 mt-3">
      {payload.map((entry, i) => (
        <div key={i} className="flex items-center gap-1.5">
          <span
            className="w-2.5 h-2.5 rounded-full shrink-0"
            style={{ backgroundColor: entry.color }}
          />
          <span className="text-xs text-slate-600 truncate">
            {entry.value}
          </span>
          <span className="text-xs font-medium text-slate-900 ml-auto">
            {entry.payload.percentage}%
          </span>
        </div>
      ))}
    </div>
  );
}

/**
 * Platform distribution pie chart
 */
export default function PlatformPieChart({ platformData = [], platforms = [] }) {
  const total = platformData.reduce((sum, p) => sum + p.total, 0);
  const platformMap = new Map(platforms.map((p) => [p.value, p]));

  const chartData = platformData.map((p, i) => {
    const meta = platformMap.get(p._id);
    return {
      name: meta ? `${meta.icon ? meta.icon + " " : ""}${meta.label || p._id}` : p._id,
      value: p.total,
      percentage: total > 0 ? ((p.total / total) * 100).toFixed(1) : 0,
      color: meta?.color || CHART_COLORS[i % CHART_COLORS.length],
    };
  });

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Platform Distribution</CardTitle>
        <span className="text-xs text-slate-600">
          By total volume
        </span>
      </CardHeader>

      {chartData.length === 0 ? (
        <div className="flex-1 min-h-60 flex items-center justify-center">
          <p className="text-slate-600 text-sm">No data available yet</p>
        </div>
      ) : (
        <>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={55}
                outerRadius={90}
                paddingAngle={3}
                dataKey="value"
                strokeWidth={0}
              >
                {chartData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <CustomLegend
            payload={chartData.map((d) => ({
              value: d.name,
              color: d.color,
              payload: d,
            }))}
          />
        </>
      )}
    </Card>
  );
}
