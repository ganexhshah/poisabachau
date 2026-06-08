"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { ArrowRight, Plus, ChevronRight, CalendarClock, BellRing, Sparkles } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { CalendarEvent } from "@/lib/api";

// Helper to determine the style category for events
function getEventStyleKey(type: string): string {
  const t = type.toLowerCase();
  if (t === "income") return "Income";
  if (t === "expense") return "Expense";
  if (t === "bill") return "Bill";
  if (t === "savings" || t === "goal reminder" || t === "investment" || t === "saving/investment") return "Saving/Investment";
  return "Other";
}

// ==========================================
// 1. Monthly Overview Widget
// ==========================================
interface CalendarMonthlyOverviewProps {
  currentDate: Date;
  events: CalendarEvent[];
}

export function CalendarMonthlyOverview({ currentDate, events }: CalendarMonthlyOverviewProps) {
  // Filter events strictly belonging to the navigated month
  const targetYear = currentDate.getFullYear();
  const targetMonth = currentDate.getMonth();

  const monthEvents = events.filter((ev) => {
    try {
      const evDate = new Date(ev.date + "T00:00:00");
      return evDate.getFullYear() === targetYear && evDate.getMonth() === targetMonth;
    } catch {
      return false;
    }
  });

  let totalIncome = 0;
  let totalExpenses = 0;
  let totalBills = 0;
  let totalSavings = 0;

  monthEvents.forEach((ev) => {
    const amt = ev.amount ? Number(ev.amount) : 0;
    const styleKey = getEventStyleKey(ev.type);

    if (styleKey === "Income") {
      totalIncome += amt;
    } else if (styleKey === "Expense") {
      totalExpenses += amt;
    } else if (styleKey === "Bill") {
      totalBills += amt;
    } else if (styleKey === "Saving/Investment") {
      totalSavings += amt;
    }
  });

  const netBalance = totalIncome - totalExpenses - totalBills - totalSavings;

  const startOfMonth = new Date(targetYear, targetMonth, 1);
  const endOfMonth = new Date(targetYear, targetMonth + 1, 0);
  const options = { month: "short", day: "numeric" } as const;
  const periodLabel = `${startOfMonth.toLocaleDateString("en-IN", options)} – ${endOfMonth.toLocaleDateString("en-IN", options)}, ${targetYear}`;

  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-bold text-foreground">
          Monthly Overview
          <p className="text-[10px] text-muted-foreground font-normal mt-0.5">{periodLabel}</p>
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0 space-y-2">
        <div className="flex items-center justify-between text-xs py-1">
          <span className="text-muted-foreground font-medium">Total Income</span>
          <span className="font-bold text-green-600">₹{totalIncome.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
        </div>
        <div className="flex items-center justify-between text-xs py-1">
          <span className="text-muted-foreground font-medium">Total Expenses</span>
          <span className="font-bold text-red-500">₹{totalExpenses.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
        </div>
        <div className="flex items-center justify-between text-xs py-1">
          <span className="text-muted-foreground font-medium">Total Bills</span>
          <span className="font-bold text-indigo-600">₹{totalBills.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
        </div>
        <div className="flex items-center justify-between text-xs py-1">
          <span className="text-muted-foreground font-medium">Total Savings</span>
          <span className="font-bold text-blue-600">₹{totalSavings.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</span>
        </div>
        <div className="border-t border-dashed border-border my-1.5" />
        <div className="flex items-center justify-between text-xs py-1 font-bold">
          <span className="text-foreground">Net Balance</span>
          <span className={cn("text-sm", netBalance >= 0 ? "text-foreground" : "text-red-500")}>
            ₹{netBalance.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

// ==========================================
// 2. Top Categories Donut Chart Widget
// ==========================================
interface CalendarTopCategoriesChartProps {
  events: CalendarEvent[];
}

const PALETTE = ["#6366F1", "#3B82F6", "#22C55E", "#F59E0B", "#EC4899", "#8B5CF6", "#14B8A6"];

export function CalendarTopCategoriesChart({ events }: CalendarTopCategoriesChartProps) {
  // Aggregate categories
  const categoriesMap: Record<string, number> = {};
  let totalAmount = 0;

  events.forEach((ev) => {
    const amt = ev.amount ? Number(ev.amount) : 0;
    if (amt <= 0) return;

    const catName = ev.category?.name || "Uncategorized";
    categoriesMap[catName] = (categoriesMap[catName] || 0) + amt;
    totalAmount += amt;
  });

  const rawData = Object.entries(categoriesMap).map(([name, val]) => ({
    name,
    value: val,
  }));

  // Sort by total amount descending
  rawData.sort((a, b) => b.value - a.value);

  // Group into top 4 + others if needed
  let chartData: { name: string; value: number; color: string }[] = [];
  if (rawData.length > 5) {
    const top4 = rawData.slice(0, 4);
    const othersVal = rawData.slice(4).reduce((acc, curr) => acc + curr.value, 0);

    chartData = top4.map((item, idx) => ({
      name: item.name,
      value: totalAmount > 0 ? parseFloat(((item.value / totalAmount) * 100).toFixed(1)) : 0,
      color: PALETTE[idx % PALETTE.length],
    }));

    chartData.push({
      name: "Others",
      value: totalAmount > 0 ? parseFloat(((othersVal / totalAmount) * 100).toFixed(1)) : 0,
      color: "#94A3B8",
    });
  } else {
    chartData = rawData.map((item, idx) => ({
      name: item.name,
      value: totalAmount > 0 ? parseFloat(((item.value / totalAmount) * 100).toFixed(1)) : 0,
      color: PALETTE[idx % PALETTE.length],
    }));
  }

  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-1">
        <CardTitle className="text-base font-semibold">Top Categories</CardTitle>
      </CardHeader>
      <CardContent className="pt-0 flex flex-col items-center">
        {totalAmount === 0 ? (
          <div className="h-32 flex items-center justify-center text-xs text-muted-foreground w-full">
            No transaction data available
          </div>
        ) : (
          <>
            {/* Donut Chart */}
            <div className="h-32 w-full relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip
                    formatter={(v) => [`${v}%`, "Percentage"]}
                    contentStyle={{ fontSize: 11, borderRadius: 6 }}
                  />
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={36}
                    outerRadius={50}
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
            <div className="w-full grid grid-cols-2 gap-x-2 gap-y-1 text-[10px] mt-1">
              {chartData.map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="size-2 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="text-muted-foreground font-medium truncate">{item.name}</span>
                  </div>
                  <span className="font-bold text-foreground shrink-0">{item.value}%</span>
                </div>
              ))}
            </div>
          </>
        )}

        <div className="w-full flex justify-start mt-3">
          <Link href="/dashboard/reports" className="text-[11px] text-indigo-600 font-semibold flex items-center gap-0.5 hover:underline">
            View Full Report <ArrowRight className="size-3" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

// ==========================================
// 3. Upcoming (Next 7 Days) Widget
// ==========================================
interface CalendarUpcomingEventsProps {
  events: CalendarEvent[];
}

const UPCOMING_TYPE_STYLES: Record<string, { bg: string; color: string }> = {
  Income: { bg: "bg-green-100", color: "text-green-600" },
  Expense: { bg: "bg-rose-100", color: "text-rose-600" },
  Bill: { bg: "bg-purple-100", color: "text-purple-600" },
  "Saving/Investment": { bg: "bg-blue-100", color: "text-blue-600" },
  Other: { bg: "bg-slate-100", color: "text-slate-600" },
};

export function CalendarUpcomingEvents({ events }: CalendarUpcomingEventsProps) {
  // Get upcoming events in the next 7 days (inclusive of today)
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const sevenDaysLater = new Date(today);
  sevenDaysLater.setDate(today.getDate() + 7);

  const upcoming = events
    .filter((ev) => {
      try {
        const evDate = new Date(ev.date + "T00:00:00");
        return evDate >= today && evDate <= sevenDaysLater;
      } catch {
        return false;
      }
    })
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 4);

  return (
    <Card className="shadow-sm flex flex-col justify-between">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">
          Upcoming <span className="text-xs font-normal text-muted-foreground">(Next 7 Days)</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0 space-y-3 pb-3">
        {upcoming.length === 0 ? (
          <div className="text-xs text-muted-foreground py-4 text-center">
            No events scheduled for the next 7 days
          </div>
        ) : (
          upcoming.map((item) => {
            const styleKey = getEventStyleKey(item.type);
            const style = UPCOMING_TYPE_STYLES[styleKey] || UPCOMING_TYPE_STYLES.Other;
            const formattedDate = new Date(item.date + "T00:00:00").toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
            });

            return (
              <div key={item.id} className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className={cn("size-7 rounded-lg flex items-center justify-center shrink-0", style.bg, style.color)}>
                    <CalendarClock className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-foreground leading-tight truncate">{item.name}</p>
                    <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">{formattedDate}</p>
                  </div>
                </div>
                {item.amount !== undefined && item.amount !== null && (
                  <span className="text-xs font-bold text-foreground whitespace-nowrap">
                    ₹{Number(item.amount).toLocaleString("en-IN")}
                  </span>
                )}
              </div>
            );
          })
        )}
        <div className="pt-1.5 border-t border-border mt-1">
          <Link href="/dashboard/bills" className="text-[11px] text-indigo-600 font-semibold flex items-center gap-0.5 hover:underline">
            View All Upcoming <ArrowRight className="size-3" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

// ==========================================
// 4. Quick Actions Widget
// ==========================================
interface CalendarQuickActionsProps {
  onAddEvent?: () => void;
}

export function CalendarQuickActions({ onAddEvent }: CalendarQuickActionsProps) {
  const quickLinks = [
    { title: "Add New Event",      desc: "Log a custom transaction",   icon: <Plus className="size-4" />,       color: "bg-indigo-100 text-indigo-600" },
    { title: "Add Bill Reminder",  desc: "Schedule alert for utility", icon: <BellRing className="size-4" />,   color: "bg-purple-100 text-purple-600" },
    { title: "Add Goal Reminder",  desc: "Savings checkpoint",         icon: <Sparkles className="size-4" />,   color: "bg-orange-100 text-orange-600" },
  ];

  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="pt-0 space-y-2">
        {quickLinks.map((item, idx) => (
          <button
            key={idx}
            type="button"
            onClick={onAddEvent}
            className="w-full flex items-center justify-between p-2 rounded-lg border border-border hover:bg-slate-50 cursor-pointer transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <div className={`size-8 rounded-full flex items-center justify-center shrink-0 ${item.color}`}>
                {item.icon}
              </div>
              <div>
                <p className="text-xs font-bold text-foreground leading-tight">{item.title}</p>
              </div>
            </div>
            <ChevronRight className="size-4 text-muted-foreground shrink-0" />
          </button>
        ))}
      </CardContent>
    </Card>
  );
}


