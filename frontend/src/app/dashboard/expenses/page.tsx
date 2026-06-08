"use client";

import { useEffect, useState } from "react";
import {
  TrendingDown,
  CalendarDays,
  BarChart2,
  ArrowDownCircle,
} from "lucide-react";
import { SummaryStatCard, SummaryStatCardSkeleton } from "@/components/dashboard/summary-stat-card";
import { ExpensesTable } from "@/components/expenses/expenses-table";
import { PageHeader } from "@/components/dashboard/page-header";
import { reports, TypeStats } from "@/lib/api";

function calculateChangePercent(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  const change = ((current - previous) / previous) * 100;
  return parseFloat(change.toFixed(2));
}

function formatHighestDate(dateStr: string | null): string {
  if (!dateStr) return "N/A";
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  } catch (e) {
    return dateStr;
  }
}

function formatHighestExpense(dateStr: string | null, desc: string | null): string {
  if (!dateStr) return "N/A";
  const formattedDate = formatHighestDate(dateStr);
  return desc ? `${formattedDate} (${desc})` : formattedDate;
}

export default function ExpensesPage() {
  const [stats, setStats] = useState<TypeStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const fetchStats = () => {
    reports.stats("expense")
      .then((res) => {
        setStats(res);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load expense stats:", err);
        setIsLoading(false);
      });
  };

  useEffect(() => {
    fetchStats();
  }, [refreshTrigger]);

  const handleRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  const statCardsData = stats ? [
    {
      title: "Total Expense (This Month)",
      value: `₹${stats.this_month_total.toLocaleString("en-IN")}`,
      subtitle: "Last Month",
      subtitleValue: `₹${stats.last_month_total.toLocaleString("en-IN")}`,
      changePercent: calculateChangePercent(stats.this_month_total, stats.last_month_total),
      changePositive: stats.this_month_total <= stats.last_month_total, // Positive for expense means it went down
      icon: <ArrowDownCircle className="size-5" />,
      iconBg: "bg-red-100",
      iconColor: "text-red-500",
    },
    {
      title: "Average Daily Expense",
      value: `₹${Math.round(stats.avg_daily_this_month).toLocaleString("en-IN")}`,
      subtitle: "Last Month",
      subtitleValue: `₹${Math.round(stats.avg_daily_last_month).toLocaleString("en-IN")}`,
      changePercent: calculateChangePercent(stats.avg_daily_this_month, stats.avg_daily_last_month),
      changePositive: stats.avg_daily_this_month <= stats.avg_daily_last_month, // Positive if average daily expense decreased
      icon: <BarChart2 className="size-5" />,
      iconBg: "bg-orange-100",
      iconColor: "text-orange-500",
    },
    {
      title: "Total Transactions",
      value: String(stats.this_month_count),
      subtitle: "Last Month",
      subtitleValue: String(stats.last_month_count),
      changePercent: calculateChangePercent(stats.this_month_count, stats.last_month_count),
      changePositive: stats.this_month_count <= stats.last_month_count, // Positive if transaction counts decreased
      icon: <CalendarDays className="size-5" />,
      iconBg: "bg-pink-100",
      iconColor: "text-pink-500",
    },
    {
      title: "Highest Expense",
      value: `₹${stats.highest_value.toLocaleString("en-IN")}`,
      subtitle: "Date",
      subtitleValue: formatHighestExpense(stats.highest_date, stats.highest_desc),
      changePercent: 0,
      changePositive: true,
      icon: <TrendingDown className="size-5" />,
      iconBg: "bg-violet-100",
      iconColor: "text-violet-600",
    },
  ] : [];

  return (
    <>
      <PageHeader
        title="Expenses"
        breadcrumb={[{ label: "Dashboard", href: "/dashboard" }]}
        ctaLabel="Add Expense"
        ctaColorClass="bg-violet-600"
        ctaHoverClass="hover:bg-violet-700"
      />
      <div className="space-y-4 min-w-0 p-3 md:p-5">
        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {isLoading || !stats
            ? Array.from({ length: 4 }).map((_, i) => <SummaryStatCardSkeleton key={i} />)
            : statCardsData.map((stat) => (
                <SummaryStatCard key={stat.title} {...stat} />
              ))}
        </div>

        {/* Transaction Table */}
        <ExpensesTable onRefresh={handleRefresh} />
      </div>
    </>
  );
}
