"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface MonthlyTrendItem {
  month: string;
  income: number;
  expense: number;
  saving: number;
  net_savings: number;
}

interface SavingsTrendChartProps {
  data: MonthlyTrendItem[];
}

const formatCurrency = (value: number) =>
  value >= 1000 ? `₹${(value / 1000).toFixed(0)}K` : `₹${value}`;

const formatMonthKey = (monthStr: string) => {
  if (!monthStr || !monthStr.includes("-")) return monthStr;
  const [year, month] = monthStr.split("-");
  const d = new Date(parseInt(year), parseInt(month) - 1, 1);
  return d.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
};

export function SavingsTrendChart({ data }: SavingsTrendChartProps) {
  const chartData = data.map((item) => ({
    month: formatMonthKey(item.month),
    Savings: item.net_savings,
  }));

  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">Monthly Savings Trend</CardTitle>
      </CardHeader>
      <CardContent className="pt-0 flex flex-col justify-center">
        <div className="h-44">
          {chartData.length === 0 ? (
            <p className="text-center text-xs text-muted-foreground py-12">No trend data available.</p>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="savingsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22C55E" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 10, fill: "#94A3B8" }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  tickFormatter={formatCurrency}
                  tick={{ fontSize: 10, fill: "#94A3B8" }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  formatter={(v) => [`₹${Number(v).toLocaleString("en-IN")}`, "Savings"]}
                  contentStyle={{
                    fontSize: 12,
                    borderRadius: 8,
                    border: "1px solid #E2E8F0",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="Savings"
                  stroke="#22C55E"
                  strokeWidth={2}
                  fill="url(#savingsGrad)"
                  dot={{ r: 3, stroke: "#22C55E", strokeWidth: 1.5, fill: "#FFF" }}
                  activeDot={{ r: 5 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
        <div className="flex justify-center mt-2 gap-2 text-xs">
          <span className="flex items-center gap-1.5 text-muted-foreground">
            <span className="size-2 rounded-full bg-green-500" />
            Net Savings
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
