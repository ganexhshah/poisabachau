"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Category } from "@/lib/api";

interface CategorySummaryChartProps {
  categoriesList: Category[];
}

export function CategorySummaryChart({ categoriesList }: CategorySummaryChartProps) {
  const expenseCount = categoriesList.filter(c => c.type === "expense").length;
  const incomeCount = categoriesList.filter(c => c.type === "income").length;
  const savingCount = categoriesList.filter(c => c.type === "saving").length;
  const creditCount = categoriesList.filter(c => c.type === "credit" || c.type === "transfer").length;

  const total = categoriesList.length;

  const rawData = [
    { name: "Expenses", value: expenseCount, color: "#f43f5e" }, // rose-500
    { name: "Income", value: incomeCount, color: "#10b981" },   // emerald-500
    { name: "Savings", value: savingCount, color: "#06b6d4" },   // cyan-500
    { name: "Credit/Transfer", value: creditCount, color: "#f59e0b" },  // amber-500
  ];

  const chartData = rawData.filter(item => item.value > 0);

  const dataWithPercent = chartData.map(item => ({
    ...item,
    percent: total > 0 ? `${((item.value / total) * 100).toFixed(1)}%` : "0%",
  }));

  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">Category Summary</CardTitle>
      </CardHeader>
      <CardContent className="pt-0 flex flex-col items-center">
        {/* Pie Chart with center text overlay */}
        <div className="h-44 w-full relative flex items-center justify-center">
          {total === 0 ? (
            <div className="text-center text-xs text-muted-foreground">No categories</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip
                  formatter={(v) => [`${v} Categories`, "Count"]}
                  contentStyle={{
                    fontSize: 12,
                    borderRadius: 8,
                    border: "1px solid #E2E8F0",
                  }}
                />
                <Pie
                  data={dataWithPercent}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {dataWithPercent.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          )}
          
          {/* Center Text */}
          <div className="absolute text-center">
            <p className="text-xl font-bold leading-none">{total}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight font-medium">Total<br />Categories</p>
          </div>
        </div>

        {/* Legend */}
        <div className="w-full space-y-1 mt-2 text-xs">
          {dataWithPercent.map((item) => (
            <div key={item.name} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="size-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-muted-foreground font-medium">{item.name}</span>
              </div>
              <div className="flex items-center gap-1 font-bold text-foreground">
                <span>{item.value}</span>
                <span className="text-[10px] text-muted-foreground font-normal">({item.percent})</span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
