"use client";

import { useEffect, useState } from "react";
import { Target, PiggyBank, TrendingUp, Percent, Plus, Bell, CalendarDays, ChevronDown, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";
import { SummaryStatCard } from "@/components/dashboard/summary-stat-card";
import { GoalsTable } from "@/components/goals/goals-table";
import { GoalsProgressOverview } from "@/components/goals/goals-progress-overview";
import { UpcomingGoals } from "@/components/goals/upcoming-goals";
import { AddGoalDialog } from "@/components/goals/add-goal-dialog";
import { goals as goalsApi, Goal } from "@/lib/api";

export default function GoalsPage() {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [goalsList, setGoalsList] = useState<Goal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);

  const fetchGoals = async () => {
    try {
      const data = await goalsApi.list();
      setGoalsList(data);
    } catch (err) {
      console.error("Failed to fetch goals:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, [refreshTrigger]);

  const handleRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  const handleAddGoal = () => {
    setEditingGoal(null);
    setIsAddOpen(true);
  };

  const handleEditGoal = (goal: Goal) => {
    setEditingGoal(goal);
    setIsAddOpen(true);
  };

  const handleDeposit = async (goal: Goal) => {
    const amountStr = prompt(`Enter amount to deposit for "${goal.name}" (will be deducted from linked account if configured):`);
    if (!amountStr) return;
    const amount = parseFloat(amountStr);
    if (isNaN(amount) || amount <= 0) {
      alert("Please enter a valid deposit amount.");
      return;
    }
    try {
      await goalsApi.deposit(goal.id, amount);
      handleRefresh();
      alert("Deposit successful!");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Deposit failed");
    }
  };

  // Recompute statistics dynamically
  const totalGoals = goalsList.length;
  const totalSaved = goalsList.reduce((s, g) => s + Number(g.saved_amount), 0);
  const totalTarget = goalsList.reduce((s, g) => s + Number(g.target_amount), 0);
  const averageProgress = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;

  const goalsStats = [
    {
      title: "Total Goals",
      value: String(totalGoals),
      subtitle: "Category",
      subtitleValue: "All Goals",
      changePercent: 0,
      changePositive: true,
      icon: <Target className="size-5" />,
      iconBg: "bg-purple-100",
      iconColor: "text-purple-600",
    },
    {
      title: "Total Saved",
      value: `₹${totalSaved.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      subtitle: "Status",
      subtitleValue: "Across all goals",
      changePercent: 12.5,
      changePositive: true,
      icon: <PiggyBank className="size-5" />,
      iconBg: "bg-green-100",
      iconColor: "text-green-600",
    },
    {
      title: "Total Target",
      value: `₹${totalTarget.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      subtitle: "Status",
      subtitleValue: "Across all goals",
      changePercent: 5.4,
      changePositive: true,
      icon: <TrendingUp className="size-5" />,
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
    },
    {
      title: "Average Progress",
      value: `${averageProgress.toFixed(2)}%`,
      subtitle: "Status",
      subtitleValue: "Across all goals",
      changePercent: 3.2,
      changePositive: true,
      icon: <Percent className="size-5" />,
      iconBg: "bg-orange-100",
      iconColor: "text-orange-500",
    },
  ];

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-screen bg-slate-50">
        <div className="flex flex-col items-center gap-2">
          <div className="size-10 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin" />
          <span className="text-xs font-semibold text-muted-foreground">Loading goals...</span>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* ── Custom header ── */}
      <header className="flex items-center justify-between px-4 md:px-6 py-3 md:py-4 bg-white border-b border-border shrink-0 gap-3 flex-wrap">
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight">Goals</h1>
          <nav className="flex items-center gap-1 mt-0.5">
            <Link href="/dashboard" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
              Dashboard
            </Link>
            <ChevronRight className="size-3 text-muted-foreground" />
            <span className="text-xs text-foreground font-medium">Goals</span>
          </nav>
        </div>

        <div className="flex items-center gap-2 md:gap-3">
          {/* Date picker */}
          <DropdownMenu>
            <DropdownMenuTrigger className="hidden sm:flex items-center gap-2 text-sm font-medium border border-input rounded-md px-3 py-2 bg-background hover:bg-accent cursor-pointer select-none outline-none">
              <CalendarDays className="size-4 text-muted-foreground" />
              <span className="hidden md:inline">All Time</span>
              <ChevronDown className="size-3.5 text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>This Month</DropdownMenuItem>
              <DropdownMenuItem>This Year</DropdownMenuItem>
              <DropdownMenuItem>All Time</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Add Goal button */}
          <button
            type="button"
            onClick={handleAddGoal}
            className="inline-flex items-center gap-1.5 text-white bg-indigo-600 hover:bg-indigo-700 shadow font-semibold text-xs md:text-sm h-9 px-3 md:px-4 rounded-md cursor-pointer outline-none transition-colors"
          >
            <Plus className="size-4" />
            <span className="hidden sm:inline">Add Goal</span>
            <span className="sm:hidden">Add</span>
          </button>

          {/* Notifications */}
          <div className="relative">
            <Button variant="outline" size="icon" className="relative size-9">
              <Bell className="size-4" />
            </Button>
            <Badge className="absolute -top-1.5 -right-1.5 size-5 flex items-center justify-center p-0 text-[10px] bg-red-500 border-white border-2">
              0
            </Badge>
          </div>
        </div>
      </header>

      <div className="space-y-4 min-w-0 p-3 md:p-5">
        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {goalsStats.map((stat) => (
            <SummaryStatCard key={stat.title} {...stat} />
          ))}
        </div>

        {/* Goals Table */}
        <GoalsTable
          goals={goalsList}
          onAddGoal={handleAddGoal}
          onEditGoal={handleEditGoal}
          onDeposit={handleDeposit}
          onRefresh={handleRefresh}
        />

        {/* Bottom Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5">
            <GoalsProgressOverview goals={goalsList} />
          </div>
          <div className="lg:col-span-7">
            <UpcomingGoals goals={goalsList} onAddGoal={handleAddGoal} />
          </div>
        </div>
      </div>

      {/* Add Goal Dialog */}
      <AddGoalDialog
        isOpen={isAddOpen}
        onOpenChange={setIsAddOpen}
        editingGoal={editingGoal}
        onSuccess={handleRefresh}
      />
    </>
  );
}
