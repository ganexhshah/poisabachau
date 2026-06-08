"use client";

import { useEffect, useState } from "react";
import {
  Wallet,
  CalendarDays,
  TrendingUp,
  BarChart2,
} from "lucide-react";
import { SummaryStatCard, SummaryStatCardSkeleton } from "@/components/dashboard/summary-stat-card";
import { IncomeTable } from "@/components/income/income-table";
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

export default function IncomePage() {
  const [stats, setStats] = useState<TypeStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const fetchStats = () => {
    reports.stats("income")
      .then((res) => {
        setStats(res);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load income stats:", err);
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
      title: "Total Income (This Month)",
      value: `₹${stats.this_month_total.toLocaleString("en-IN")}`,
      subtitle: "Last Month",
      subtitleValue: `₹${stats.last_month_total.toLocaleString("en-IN")}`,
      changePercent: calculateChangePercent(stats.this_month_total, stats.last_month_total),
      changePositive: stats.this_month_total >= stats.last_month_total,
      icon: <Wallet className="size-5" />,
      iconBg: "bg-green-100",
      iconColor: "text-green-600",
    },
    {
      title: "Average Daily Income",
      value: `₹${Math.round(stats.avg_daily_this_month).toLocaleString("en-IN")}`,
      subtitle: "Last Month",
      subtitleValue: `₹${Math.round(stats.avg_daily_last_month).toLocaleString("en-IN")}`,
      changePercent: calculateChangePercent(stats.avg_daily_this_month, stats.avg_daily_last_month),
      changePositive: stats.avg_daily_this_month >= stats.avg_daily_last_month,
      icon: <BarChart2 className="size-5" />,
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
    },
    {
      title: "Total Transactions",
      value: String(stats.this_month_count),
      subtitle: "Last Month",
      subtitleValue: String(stats.last_month_count),
      changePercent: calculateChangePercent(stats.this_month_count, stats.last_month_count),
      changePositive: stats.this_month_count >= stats.last_month_count,
      icon: <CalendarDays className="size-5" />,
      iconBg: "bg-orange-100",
      iconColor: "text-orange-500",
    },
    {
      title: "Highest Income",
      value: `₹${stats.highest_value.toLocaleString("en-IN")}`,
      subtitle: "Date",
      subtitleValue: formatHighestDate(stats.highest_date),
      changePercent: 0,
      changePositive: true,
      icon: <TrendingUp className="size-5" />,
      iconBg: "bg-violet-100",
      iconColor: "text-violet-600",
    },
  ] : [];

  return (
    <>
      <PageHeader
        title="Income"
        breadcrumb={[{ label: "Dashboard", href: "/dashboard" }]}
        ctaLabel="Add Income"
        ctaColorClass="bg-green-600"
        ctaHoverClass="hover:bg-green-700"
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
        <IncomeTable onRefresh={handleRefresh} />
      </div>
    </>
  );
}
