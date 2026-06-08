"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface MonthlyTrendItem {
  month: string;
  income: number;
  expense: number;
  saving: number;
  net_savings: number;
}

interface IncomeExpenseChartProps {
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

export function IncomeExpenseChart({ data }: IncomeExpenseChartProps) {
  const chartData = data.map((item) => ({
    month: formatMonthKey(item.month),
    Income: item.income,
    Expense: item.expense,
  }));

  return (
    <Card className="shadow-sm h-full flex flex-col">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold">
            Income vs Expense
          </CardTitle>
          <div className="flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-green-500" />
            <span className="text-xs text-muted-foreground mr-3">Income</span>
            <span className="size-2 rounded-full bg-red-500" />
            <span className="text-xs text-muted-foreground mr-4">Expense</span>

            <Select defaultValue="bar">
              <SelectTrigger className="h-7 w-28 text-xs font-medium bg-background border border-input">
                <SelectValue placeholder="Chart Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="bar" className="text-xs">Bar Chart</SelectItem>
                <SelectItem value="line" className="text-xs">Line Chart</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0 flex-1 min-h-[260px] flex flex-col justify-center">
        {chartData.length === 0 ? (
          <p className="text-center text-xs text-muted-foreground py-12">No data available for chart</p>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              barGap={4}
            >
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
                formatter={(v) => [`₹${Number(v).toLocaleString("en-IN")}`, ""]}
                contentStyle={{
                  fontSize: 12,
                  borderRadius: 8,
                  border: "1px solid #E2E8F0",
                  boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.05)",
                }}
              />
              <Bar
                dataKey="Income"
                fill="#22C55E"
                radius={[4, 4, 0, 0]}
                barSize={16}
              />
              <Bar
                dataKey="Expense"
                fill="#EF4444"
                radius={[4, 4, 0, 0]}
                barSize={16}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </CardContent>
    </Card>
  );
}
