"use client";

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Goal } from "@/lib/api";

interface GoalsProgressOverviewProps {
  goals: Goal[];
}

export function GoalsProgressOverview({ goals }: GoalsProgressOverviewProps) {
  const completedCount = goals.filter(g => Number(g.saved_amount) >= Number(g.target_amount)).length;
  const inProgressCount = goals.length - completedCount;
  
  const totalTarget = goals.reduce((s, g) => s + Number(g.target_amount), 0);
  const totalSaved = goals.reduce((s, g) => s + Number(g.saved_amount), 0);
  const averageProgress = totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 10000) / 100 : 0;

  const data = [
    { name: "In Progress", value: inProgressCount, color: "#3B82F6" }, // blue
    { name: "Completed", value: completedCount, color: "#22C55E" },   // green
  ].filter(item => item.value > 0);

  // Fallback if no goals exist
  const chartData = data.length > 0 ? data : [{ name: "No Goals", value: 1, color: "#94A3B8" }];

  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">Goal Progress Overview</CardTitle>
      </CardHeader>
      <CardContent className="pt-0 flex flex-col items-center">
        {/* Pie Chart with Center Text */}
        <div className="h-44 w-full relative flex items-center justify-center">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Tooltip
                formatter={(v) => [`${v} Goals`, "Count"]}
                contentStyle={{ fontSize: 12, borderRadius: 8 }}
              />
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={70}
                paddingAngle={2}
                dataKey="value"
                strokeWidth={0}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>

          {/* Center Text */}
          <div className="absolute text-center">
            <p className="text-xl font-bold leading-none">{averageProgress.toFixed(2)}%</p>
            <p className="text-[9px] text-muted-foreground mt-1 leading-tight font-medium">Average Progress</p>
          </div>
        </div>

        {/* Legend */}
        <div className="w-full flex items-center justify-around text-xs mt-3">
          {goals.length > 0 ? (
            data.map((item) => (
              <div key={item.name} className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-muted-foreground font-semibold">
                  {item.name}: <span className="text-foreground font-bold">{item.value} {item.value === 1 ? "Goal" : "Goals"}</span>
                </span>
              </div>
            ))
          ) : (
            <span className="text-muted-foreground">No saving goals created yet.</span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
