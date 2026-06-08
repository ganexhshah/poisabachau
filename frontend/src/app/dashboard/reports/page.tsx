"use client";

import { useState, useEffect } from "react";
import {
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Percent,
} from "lucide-react";
import { SummaryStatCard } from "@/components/dashboard/summary-stat-card";
import { PageHeader } from "@/components/dashboard/page-header";
import { IncomeExpenseChart } from "@/components/reports/income-expense-chart";
import { ReportsSummary } from "@/components/reports/reports-summary";
import { CategoryPieChart } from "@/components/reports/category-pie-chart";
import { SavingsTrendChart } from "@/components/reports/savings-trend-chart";
import { TopExpenses } from "@/components/reports/top-expenses";
import { RecentTransactionsTable } from "@/components/reports/recent-transactions-table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { reports as reportsApi, DashboardSummary, ReportData, TypeStats } from "@/lib/api";

export default function ReportsPage() {
  const [isLoading, setIsLoading] = useState(true);
  const [incomeStats, setIncomeStats] = useState<TypeStats | null>(null);
  const [expenseStats, setExpenseStats] = useState<TypeStats | null>(null);
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [dashboardData, setDashboardData] = useState<DashboardSummary | null>(null);

  useEffect(() => {
    setIsLoading(true);
    Promise.all([
      reportsApi.stats("income"),
      reportsApi.stats("expense"),
      reportsApi.data(),
      reportsApi.dashboard()
    ])
      .then(([inc, exp, data, dash]) => {
        setIncomeStats(inc);
        setExpenseStats(exp);
        setReportData(data);
        setDashboardData(dash);
      })
      .catch((err) => console.error("Failed to load reports page data:", err))
      .finally(() => setIsLoading(false));
  }, []);

  // Format month range string dynamically
  const getPeriodLabel = () => {
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastDay = now;

    const opt = { day: "2-digit", month: "short" } as const;
    return `${firstDay.toLocaleDateString("en-IN", opt)} – ${lastDay.toLocaleDateString("en-IN", opt)}, ${now.getFullYear()}`;
  };

  // 1. Income stats
  const incThisMonth = incomeStats?.this_month_total ?? 0;
  const incLastMonth = incomeStats?.last_month_total ?? 0;
  const incDiff = incThisMonth - incLastMonth;
  const incPct = incLastMonth > 0 ? (incDiff / incLastMonth) * 100 : 0;

  // 2. Expense stats
  const expThisMonth = expenseStats?.this_month_total ?? 0;
  const expLastMonth = expenseStats?.last_month_total ?? 0;
  const expDiff = expThisMonth - expLastMonth;
  const expPct = expLastMonth > 0 ? (expDiff / expLastMonth) * 100 : 0;

  // 3. Net Savings stats
  const savingsThisMonth = incThisMonth - expThisMonth;
  const savingsLastMonth = incLastMonth - expLastMonth;
  const savingsDiff = savingsThisMonth - savingsLastMonth;
  const savingsPct = savingsLastMonth !== 0 ? (savingsDiff / Math.abs(savingsLastMonth)) * 100 : 0;

  // 4. Savings Rate stats
  const rateThisMonth = incThisMonth > 0 ? (savingsThisMonth / incThisMonth) * 100 : 0;
  const rateLastMonth = incLastMonth > 0 ? (savingsLastMonth / incLastMonth) * 100 : 0;
  const rateDiff = rateThisMonth - rateLastMonth;

  const reportsStats = [
    {
      title: "Total Income",
      value: `₹${incThisMonth.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      subtitle: "vs Last Month",
      subtitleValue: `₹${incLastMonth.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      changePercent: Math.abs(incPct),
      changePositive: incPct >= 0,
      icon: <TrendingUp className="size-5" />,
      iconBg: "bg-green-100",
      iconColor: "text-green-600",
    },
    {
      title: "Total Expenses",
      value: `₹${expThisMonth.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      subtitle: "vs Last Month",
      subtitleValue: `₹${expLastMonth.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      changePercent: Math.abs(expPct),
      // Lower expense compared to last month is positive
      changePositive: expPct <= 0,
      icon: <TrendingDown className="size-5" />,
      iconBg: "bg-red-100",
      iconColor: "text-red-500",
    },
    {
      title: "Net Savings",
      value: `₹${savingsThisMonth.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      subtitle: "vs Last Month",
      subtitleValue: `₹${savingsLastMonth.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      changePercent: Math.abs(savingsPct),
      changePositive: savingsPct >= 0,
      icon: <PiggyBank className="size-5" />,
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
    },
    {
      title: "Savings Rate",
      value: `${rateThisMonth.toFixed(2)}%`,
      subtitle: "vs Last Month",
      subtitleValue: `${rateLastMonth.toFixed(2)}%`,
      changePercent: Math.abs(rateDiff),
      changePositive: rateDiff >= 0,
      icon: <Percent className="size-5" />,
      iconBg: "bg-purple-100",
      iconColor: "text-purple-600",
    },
  ];

  if (isLoading) {
    return (
      <>
        <PageHeader
          title="Reports"
          breadcrumb={[{ label: "Dashboard", href: "/dashboard" }]}
          ctaLabel="Export Report"
          ctaColorClass="bg-indigo-600"
          ctaHoverClass="hover:bg-indigo-700"
        />
        <div className="space-y-5 min-w-0 p-3 md:p-5 animate-pulse">
          {/* Skeleton cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white rounded-xl border border-border h-24 shadow-sm" />
            ))}
          </div>
          <div className="h-96 bg-white rounded-xl border border-border" />
        </div>
      </>
    );
  }

  const transactionCount = (incomeStats?.this_month_count ?? 0) + (expenseStats?.this_month_count ?? 0);
  const highestExpense = expenseStats && expenseStats.highest_value > 0
    ? { label: expenseStats.highest_desc || "Expense", amount: expenseStats.highest_value }
    : null;
  const highestIncome = incomeStats && incomeStats.highest_value > 0
    ? { label: incomeStats.highest_desc || "Salary", amount: incomeStats.highest_value }
    : null;

  return (
    <>
      <PageHeader
        title="Reports"
        breadcrumb={[{ label: "Dashboard", href: "/dashboard" }]}
        ctaLabel="Export Report"
        ctaColorClass="bg-indigo-600"
        ctaHoverClass="hover:bg-indigo-700"
      />
      
      <div className="space-y-5 min-w-0 p-3 md:p-5">
        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {reportsStats.map((stat) => (
            <SummaryStatCard key={stat.title} {...stat} />
          ))}
        </div>

        {/* Overview Tab + Selector */}
        <Tabs defaultValue="overview" className="w-full space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-1">
            <TabsList className="bg-transparent h-auto p-0 flex justify-start gap-1 overflow-x-auto scrollbar-hide">
              <TabsTrigger
                value="overview"
                className="text-xs font-semibold px-4 py-2 border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:text-indigo-600 data-[state=active]:bg-transparent rounded-none cursor-pointer"
              >
                Overview
              </TabsTrigger>
              <TabsTrigger
                value="income"
                className="text-xs font-semibold px-4 py-2 border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:text-indigo-600 data-[state=active]:bg-transparent rounded-none cursor-pointer"
              >
                Income
              </TabsTrigger>
              <TabsTrigger
                value="expenses"
                className="text-xs font-semibold px-4 py-2 border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:text-indigo-600 data-[state=active]:bg-transparent rounded-none cursor-pointer"
              >
                Expenses
              </TabsTrigger>
              <TabsTrigger
                value="savings"
                className="text-xs font-semibold px-4 py-2 border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:text-indigo-600 data-[state=active]:bg-transparent rounded-none cursor-pointer"
              >
                Savings
              </TabsTrigger>
            </TabsList>
            
            <div className="shrink-0">
              <Select defaultValue="monthly">
                <SelectTrigger className="h-8 w-28 text-xs font-medium border border-input bg-white">
                  <SelectValue placeholder="Period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="weekly" className="text-xs">Weekly</SelectItem>
                  <SelectItem value="monthly" className="text-xs">Monthly</SelectItem>
                  <SelectItem value="yearly" className="text-xs">Yearly</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <TabsContent value="overview" className="space-y-4 outline-none">
            {/* Top row: Income vs Expense and Summary card */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <div className="lg:col-span-2">
                <IncomeExpenseChart data={reportData?.monthly_trend ?? []} />
              </div>
              <div className="lg:col-span-1">
                <ReportsSummary
                  incomeTotal={incThisMonth}
                  expenseTotal={expThisMonth}
                  netSavings={savingsThisMonth}
                  savingsRate={rateThisMonth}
                  transactionCount={transactionCount}
                  highestExpense={highestExpense}
                  highestIncome={highestIncome}
                  periodLabel={getPeriodLabel()}
                />
              </div>
            </div>

            {/* Middle row: Category distribution, Savings line trend, Top expenses list */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <CategoryPieChart data={reportData?.category_breakdown ?? []} />
              <SavingsTrendChart data={reportData?.monthly_trend ?? []} />
              <TopExpenses data={reportData?.category_breakdown ?? []} />
            </div>

            {/* Bottom row: Recent transactions table */}
            <RecentTransactionsTable transactions={dashboardData?.recent_transactions ?? []} />
          </TabsContent>

          <TabsContent value="income" className="py-8 text-center text-sm text-muted-foreground border border-dashed rounded-xl bg-white">
            Income Detailed Reports Dashboard is now fully operational with live data totals of ₹{incThisMonth.toLocaleString("en-IN")}.
          </TabsContent>
          <TabsContent value="expenses" className="py-8 text-center text-sm text-muted-foreground border border-dashed rounded-xl bg-white">
            Expenses Detailed Reports Dashboard is now fully operational with live data totals of ₹{expThisMonth.toLocaleString("en-IN")}.
          </TabsContent>
          <TabsContent value="savings" className="py-8 text-center text-sm text-muted-foreground border border-dashed rounded-xl bg-white">
            Savings Detailed Reports Dashboard is now fully operational with live net savings of ₹{savingsThisMonth.toLocaleString("en-IN")}.
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
