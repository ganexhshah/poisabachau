"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";
import { Separator } from "@/components/ui/separator";

const defaultChartData = [
  { date: "1 May", income: 4500, expense: 2800 },
  { date: "3 May", income: 5200, expense: 3100 },
  { date: "6 May", income: 6800, expense: 3400 },
  { date: "8 May", income: 7200, expense: 4200 },
  { date: "11 May", income: 8500, expense: 4800 },
  { date: "13 May", income: 9100, expense: 5000 },
  { date: "16 May", income: 10500, expense: 5500 },
  { date: "18 May", income: 11800, expense: 6000 },
  { date: "21 May", income: 13200, expense: 6500 },
  { date: "23 May", income: 14500, expense: 7000 },
  { date: "26 May", income: 16000, expense: 7800 },
  { date: "28 May", income: 17200, expense: 8200 },
  { date: "31 May", income: 18750, expense: 8650 },
];

const formatCurrency = (value: number) =>
  value >= 1000 ? `${value / 1000}K` : `${value}`;

export interface IncomeExpenseChartProps {
  income?: number;
  expense?: number;
  savings?: number;
  chartData?: { date: string; income: number; expense: number }[];
  isLoading?: boolean;
}

export function IncomeExpenseChart({
  income = 18750,
  expense = 8650,
  savings = 10100,
  chartData,
  isLoading = false,
}: IncomeExpenseChartProps) {
  const displayChartData = chartData && chartData.length > 0 ? chartData : defaultChartData;

  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold">
            Income vs Expense{" "}
            <span className="text-muted-foreground font-normal text-sm">
              (This Month)
            </span>
          </CardTitle>
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-1 text-xs font-medium border border-input rounded-md px-2 py-1 bg-background hover:bg-accent cursor-pointer outline-none">
              This Month <ChevronDown className="size-3" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>This Week</DropdownMenuItem>
              <DropdownMenuItem>This Month</DropdownMenuItem>
              <DropdownMenuItem>Last Month</DropdownMenuItem>
              <DropdownMenuItem>This Year</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        {isLoading ? (
          <div className="h-[220px] bg-slate-100 rounded-xl animate-pulse mb-3" />
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart
              data={displayChartData}
              margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
            >
              <defs>
                <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22C55E" stopOpacity={0.18} />
                  <stop offset="95%" stopColor="#22C55E" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EF4444" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 10, fill: "#94A3B8" }}
                tickLine={false}
                axisLine={false}
                interval={2}
              />
              <YAxis
                tickFormatter={formatCurrency}
                tick={{ fontSize: 10, fill: "#94A3B8" }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                formatter={(value: any) => [`₹${Number(value).toLocaleString()}`, ""]}
                contentStyle={{
                  fontSize: 12,
                  borderRadius: 8,
                  border: "1px solid #E2E8F0",
                  boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.05)",
                }}
              />
              <Legend
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
              />
              <Area
                type="monotone"
                dataKey="income"
                name="Income"
                stroke="#22C55E"
                strokeWidth={2}
                fill="url(#incomeGrad)"
                dot={false}
                activeDot={{ r: 4 }}
              />
              <Area
                type="monotone"
                dataKey="expense"
                name="Expense"
                stroke="#EF4444"
                strokeWidth={2}
                strokeDasharray="5 3"
                fill="url(#expenseGrad)"
                dot={false}
                activeDot={{ r: 4 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}

        <Separator className="my-3" />

        {/* Summary Row */}
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-xs text-muted-foreground mb-0.5">Total Income</p>
            {isLoading ? (
              <div className="h-5 bg-slate-200 rounded w-16 mx-auto animate-pulse" />
            ) : (
              <p className="text-base font-bold text-green-600">₹{income.toLocaleString()}</p>
            )}
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-0.5">Total Expense</p>
            {isLoading ? (
              <div className="h-5 bg-slate-200 rounded w-16 mx-auto animate-pulse" />
            ) : (
              <p className="text-base font-bold text-red-500">₹{expense.toLocaleString()}</p>
            )}
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-0.5">Total Saving</p>
            {isLoading ? (
              <div className="h-5 bg-slate-200 rounded w-16 mx-auto animate-pulse" />
            ) : (
              <p className="text-base font-bold text-blue-600">₹{savings.toLocaleString()}</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
