"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface CategoryBreakdownItem {
  category: string;
  type: string;
  total: number;
  color: string;
}

interface CategoryPieChartProps {
  data: CategoryBreakdownItem[];
}

export function CategoryPieChart({ data }: CategoryPieChartProps) {
  const expenses = data.filter((item) => item.type === "expense");
  const totalExpense = expenses.reduce((sum, item) => sum + item.total, 0);

  const chartData = expenses.map((item) => {
    const pct = totalExpense > 0 ? (item.total / totalExpense) * 100 : 0;
    return {
      name: item.category,
      value: item.total,
      percent: `${pct.toFixed(1)}%`,
      color: item.color || "#94A3B8",
    };
  });

  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">Expenses by Category</CardTitle>
      </CardHeader>
      <CardContent className="pt-0 grid grid-cols-1 md:grid-cols-5 gap-3 items-center">
        {chartData.length === 0 ? (
          <div className="col-span-5 text-center text-xs text-muted-foreground py-12">
            No expense data found.
          </div>
        ) : (
          <>
            {/* Pie Chart */}
            <div className="md:col-span-2 h-44 flex justify-center items-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip
                    formatter={(v) => [`₹${Number(v).toLocaleString("en-IN")}`, "Amount"]}
                    contentStyle={{
                      fontSize: 12,
                      borderRadius: 8,
                      border: "1px solid #E2E8F0",
                    }}
                  />
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Legend */}
            <div className="md:col-span-3 space-y-1 text-xs max-h-44 overflow-y-auto pr-1">
              {chartData.map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="size-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="text-muted-foreground font-medium truncate">{item.name}</span>
                  </div>
                  <div className="flex items-center gap-1.5 font-bold text-foreground shrink-0">
                    <span>₹{item.value.toLocaleString("en-IN")}</span>
                    <span className="text-[10px] text-muted-foreground font-normal">({item.percent})</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
