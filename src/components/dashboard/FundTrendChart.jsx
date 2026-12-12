"use client";

import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine,
} from "recharts";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";

function buildTrendData(transactions) {
  let balance = 0;
  const grouped = {};
  const sorted = [...transactions].sort(
    (a, b) => new Date(a.transactionDate) - new Date(b.transactionDate)
  );
  sorted.forEach((tx) => {
    const dateKey = new Date(tx.transactionDate).toLocaleDateString("en-US", {
      month: "short", day: "numeric",
    });
    balance += tx.type === "income" ? tx.amount : -tx.amount;
    grouped[dateKey] = balance;
  });
  return Object.entries(grouped)
    .slice(-30)
    .map(([date, balance]) => ({ date, balance: parseFloat(balance.toFixed(2)) }));
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  const value = payload[0].value;
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-lg text-sm">
      <p className="text-slate-500 mb-1">{label}</p>
      <p className={`font-semibold ${value >= 0 ? "text-emerald-600" : "text-rose-600"}`}>
        ৳{value?.toLocaleString()}
      </p>
    </div>
  );
}

export default function FundTrendChart({ allTransactions = [] }) {
  const trendData = buildTrendData(allTransactions);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>Fund Trend</CardTitle>
        <span className="text-xs text-slate-600">Cumulative balance over time</span>
      </CardHeader>
      {trendData.length === 0 ? (
        <div className="flex-1 min-h-60 flex items-center justify-center">
          <p className="text-slate-600 text-sm">No data available yet</p>
        </div>
      ) : (
        <div className="flex-1 min-h-[250px]">
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={trendData} margin={{ top: 4, right: 8, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" strokeOpacity={0.7} vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#475569" }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
              <YAxis tick={{ fontSize: 11, fill: "#475569" }} axisLine={false} tickLine={false}
                tickFormatter={(v) => v >= 1000 ? `৳${(v / 1000).toFixed(0)}k` : `৳${v}`} />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine y={0} stroke="#e11d48" strokeDasharray="4 4" strokeOpacity={0.5} />
              <Line type="monotone" dataKey="balance" stroke="#0f766e" strokeWidth={2.5}
                dot={false} activeDot={{ r: 5, fill: "#0f766e", strokeWidth: 0 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </Card>
  );
}
