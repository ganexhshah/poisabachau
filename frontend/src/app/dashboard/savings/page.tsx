"use client";

import { useEffect, useState } from "react";
import { PiggyBank, Target, TrendingDown, CalendarDays } from "lucide-react";
import { SummaryStatCard, SummaryStatCardSkeleton } from "@/components/dashboard/summary-stat-card";
import { PageHeader } from "@/components/dashboard/page-header";
import { SavingsGoal } from "@/components/savings/savings-goal";
import { SavingsByPayment } from "@/components/savings/savings-by-payment";
import { SavingsQuickActions } from "@/components/savings/savings-quick-actions";
import { SavingsTable } from "@/components/savings/savings-table";
import { reports, goals, TypeStats, Goal } from "@/lib/api";

function calculateChangePercent(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 100 : 0;
  const change = ((current - previous) / previous) * 100;
  return parseFloat(change.toFixed(2));
}

export default function SavingsPage() {
  const [stats, setStats] = useState<TypeStats | null>(null);
  const [goalList, setGoalList] = useState<Goal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const fetchStatsAndGoals = () => {
    Promise.all([
      reports.stats("saving"),
      goals.list()
    ])
      .then(([statsRes, goalsRes]) => {
        setStats(statsRes);
        setGoalList(goalsRes);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load savings page data:", err);
        setIsLoading(false);
      });
  };

  useEffect(() => {
    fetchStatsAndGoals();
  }, [refreshTrigger]);

  const handleRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  const statCardsData = stats ? [
    {
      title: "Total Savings Balance",
      value: `₹${stats.total_savings_all_time.toLocaleString("en-IN")}`,
      subtitle: "Last Month",
      subtitleValue: `₹${stats.total_savings_last_month.toLocaleString("en-IN")}`,
      changePercent: calculateChangePercent(stats.total_savings_all_time, stats.total_savings_last_month),
      changePositive: stats.total_savings_all_time >= stats.total_savings_last_month,
      icon: <PiggyBank className="size-5" />,
      iconBg: "bg-green-100",
      iconColor: "text-green-600",
    },
    {
      title: "This Month Savings",
      value: `₹${stats.this_month_total.toLocaleString("en-IN")}`,
      subtitle: "Last Month",
      subtitleValue: `₹${stats.last_month_total.toLocaleString("en-IN")}`,
      changePercent: calculateChangePercent(stats.this_month_total, stats.last_month_total),
      changePositive: stats.this_month_total >= stats.last_month_total,
      icon: <Target className="size-5" />,
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
    },
    {
      title: "Average Daily Saving",
      value: `₹${Number(stats.avg_daily_this_month.toFixed(2)).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      subtitle: "Last Month",
      subtitleValue: `₹${Number(stats.avg_daily_last_month.toFixed(2)).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      changePercent: calculateChangePercent(stats.avg_daily_this_month, stats.avg_daily_last_month),
      changePositive: stats.avg_daily_this_month >= stats.avg_daily_last_month,
      icon: <TrendingDown className="size-5" />,
      iconBg: "bg-orange-100",
      iconColor: "text-orange-500",
    },
    {
      title: "Total Transactions",
      value: String(stats.this_month_count),
      subtitle: "Last Month",
      subtitleValue: String(stats.last_month_count),
      changePercent: calculateChangePercent(stats.this_month_count, stats.last_month_count),
      changePositive: stats.this_month_count >= stats.last_month_count,
      icon: <CalendarDays className="size-5" />,
      iconBg: "bg-violet-100",
      iconColor: "text-violet-600",
    },
  ] : [];

  // Find a savings goal or use the first active goal
  const savingsGoal = goalList.find(g => 
    g.category?.toLowerCase() === "savings" || 
    g.name?.toLowerCase().includes("savings")
  ) || goalList[0];

  let daysLeft = 5;
  if (savingsGoal && savingsGoal.target_date) {
    try {
      const targetDate = new Date(savingsGoal.target_date);
      const today = new Date();
      const diffTime = targetDate.getTime() - today.getTime();
      daysLeft = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
    } catch (e) {
      console.error("Failed to parse target date:", e);
    }
  }

  const goalCurrent = savingsGoal ? Number(savingsGoal.saved_amount ?? savingsGoal.current_amount ?? 0) : 10000;
  const goalTarget = savingsGoal ? Number(savingsGoal.target_amount) : 15000;

  return (
    <>
      <PageHeader
        title="Savings"
        breadcrumb={[{ label: "Dashboard", href: "/dashboard" }]}
        ctaLabel="Add Savings"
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

        {/* Goal + Chart row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <SavingsGoal current={goalCurrent} goal={goalTarget} daysLeft={daysLeft} />
          <SavingsByPayment />
        </div>

        {/* Quick Actions */}
        <SavingsQuickActions />

        {/* Savings History Table */}
        <SavingsTable refreshTrigger={refreshTrigger} onRefresh={handleRefresh} />
      </div>
    </>
  );
}
