"use client";

import { useEffect, useState } from "react";
import {
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Wallet,
  BarChart2,
  Building2,
  Banknote,
  Smartphone,
  Wallet as WalletIcon,
} from "lucide-react";

import { StatCard, StatCardSkeleton } from "@/components/dashboard/stat-card";
import { IncomeExpenseChart } from "@/components/dashboard/income-expense-chart";
import { RecentTransactions, RecentTransactionsSkeleton, Transaction } from "@/components/dashboard/recent-transactions";
import { AccountsOverview, AccountsOverviewSkeleton, Account } from "@/components/dashboard/accounts-overview";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { CreditOverview, CreditOverviewSkeleton } from "@/components/dashboard/credit-overview";
import { RecentBills, RecentBillsSkeleton } from "@/components/dashboard/recent-bills";
import { DashboardHeader } from "@/components/dashboard/header";
import { reports, DashboardSummary } from "@/lib/api";

const getAccountIcon = (iconName?: string) => {
  switch (iconName?.toLowerCase()) {
    case "bank": return <Building2 className="size-4 text-blue-600" />;
    case "cash": return <Banknote className="size-4 text-green-600" />;
    case "esewa": return <Smartphone className="size-4 text-emerald-600" />;
    case "khalti": return <WalletIcon className="size-4 text-purple-600" />;
    default: return <WalletIcon className="size-4 text-slate-600" />;
  }
};

const getAccountBg = (iconName?: string) => {
  switch (iconName?.toLowerCase()) {
    case "bank": return "bg-blue-100";
    case "cash": return "bg-green-100";
    case "esewa": return "bg-emerald-100";
    case "khalti": return "bg-purple-100";
    default: return "bg-slate-100";
  }
};

export default function DashboardPage() {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    reports.dashboard()
      .then((res) => {
        setData(res);
        setIsLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load dashboard summary:", err);
        setIsLoading(false);
      });
  }, []);

  const statCards = data ? [
    {
      title: "This Month Income",
      value: `₹${data.monthly_income.toLocaleString()}`,
      icon: <TrendingUp className="size-5" />,
      iconBgClass: "bg-green-100",
      iconColorClass: "text-green-600",
      subtitle: "Updated just now",
    },
    {
      title: "This Month Expense",
      value: `₹${data.monthly_expense.toLocaleString()}`,
      icon: <TrendingDown className="size-5" />,
      iconBgClass: "bg-red-100",
      iconColorClass: "text-red-500",
      subtitle: "Updated just now",
    },
    {
      title: "This Month Savings",
      value: `₹${data.monthly_savings.toLocaleString()}`,
      icon: <PiggyBank className="size-5" />,
      iconBgClass: "bg-blue-100",
      iconColorClass: "text-blue-600",
      subtitle: "Updated just now",
    },
    {
      title: "Total Balance",
      value: `₹${data.total_balance.toLocaleString()}`,
      icon: <Wallet className="size-5" />,
      iconBgClass: "bg-violet-100",
      iconColorClass: "text-violet-600",
      subtitle: "Across all accounts",
    },
    {
      title: "Net Balance Change",
      value: `₹${(data.monthly_income - data.monthly_expense).toLocaleString()}`,
      icon: <BarChart2 className="size-5" />,
      iconBgClass: "bg-amber-100",
      iconColorClass: "text-amber-600",
      subtitle: "Income − Expense",
    },
  ] : [];

  const mappedTransactions: Transaction[] = data ? data.recent_transactions.map((tx) => ({
    id: String(tx.id),
    title: tx.description || (tx.category ? (tx.category as any).name : "Transaction"),
    type: tx.type === "saving" ? "saving" : tx.type === "income" ? "income" : (tx.type as any),
    time: tx.date,
    amount: Number(tx.amount),
  })) : [];

  const mappedAccounts: Account[] = data ? data.accounts.map((acc) => ({
    id: String(acc.id),
    name: acc.name,
    balance: Number(acc.balance),
    icon: getAccountIcon(acc.icon),
    iconBg: getAccountBg(acc.icon),
  })) : [];

  return (
    <>
      <DashboardHeader />
      <div className="space-y-3 md:space-y-4 min-w-0 p-3 md:p-5 animate-in fade-in duration-300">
        {/* ── Stat Cards Row ── */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 md:gap-3">
          {isLoading || !data
            ? Array.from({ length: 5 }).map((_, i) => <StatCardSkeleton key={i} />)
            : statCards.map((card) => <StatCard key={card.title} {...card} />)}
        </div>

        {/* ── Middle Row ── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 md:gap-4">
          <div className="lg:col-span-5">
            <IncomeExpenseChart
              income={data?.monthly_income}
              expense={data?.monthly_expense}
              savings={data?.monthly_savings}
              chartData={data?.monthly_chart_data}
              isLoading={isLoading}
            />
          </div>
          <div className="lg:col-span-4">
            {isLoading || !data ? (
              <RecentTransactionsSkeleton />
            ) : (
              <RecentTransactions data={mappedTransactions} />
            )}
          </div>
          <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3 md:gap-4">
            {isLoading || !data ? (
              <AccountsOverviewSkeleton />
            ) : (
              <AccountsOverview data={mappedAccounts} />
            )}
            <QuickActions />
          </div>
        </div>

        {/* ── Bottom Row ── */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4">
          <div className="md:col-span-5">
            {isLoading || !data ? (
              <CreditOverviewSkeleton />
            ) : (
              <CreditOverview creditGiven={data.credit_given} creditTaken={data.credit_taken} />
            )}
          </div>
          <div className="md:col-span-7">
            {isLoading || !data ? (
              <RecentBillsSkeleton />
            ) : (
              <RecentBills data={data.recent_bills} />
            )}
          </div>
        </div>
      </div>
    </>
  );
}
