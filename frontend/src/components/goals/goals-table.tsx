"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  Filter,
  Pencil,
  Trash,
  ChevronLeft,
  ChevronRight,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Goal, goals as goalsApi } from "@/lib/api";

const TABS = ["All Goals", "In Progress", "Completed"];

export const renderGoalEmoji = (name?: string) => {
  switch (name?.toLowerCase()) {
    case "education": return "🎓";
    case "travel": return "✈️";
    case "house": return "🏠";
    case "vehicle": return "🚗";
    case "laptop": return "💻";
    case "mobile": return "📱";
    case "emergency": return "💰";
    case "business": return "📈";
    default: return "🎯";
  }
};

export function getGoalPriorityStyles(priority?: string) {
  switch (priority?.toLowerCase()) {
    case "high":
      return { badge: "bg-red-50 text-red-600 border border-red-100", bar: "bg-red-500" };
    case "medium":
      return { badge: "bg-amber-50 text-amber-700 border border-amber-100", bar: "bg-amber-500" };
    case "low":
      return { badge: "bg-green-50 text-green-700 border border-green-100", bar: "bg-green-500" };
    default:
      return { badge: "bg-slate-50 text-slate-600 border border-slate-100", bar: "bg-slate-500" };
  }
}

const PAGE_SIZE_OPTIONS = [5, 10, 20];

interface GoalsTableProps {
  goals: Goal[];
  onAddGoal?: () => void;
  onEditGoal?: (goal: Goal) => void;
  onDeposit?: (goal: Goal) => void;
  onRefresh?: () => void;
}

export function GoalsTable({ goals, onAddGoal, onEditGoal, onDeposit, onRefresh }: GoalsTableProps) {
  const [activeTab, setActiveTab] = useState("All Goals");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  async function handleDelete(id: number) {
    if (confirm("Are you sure you want to delete this goal?")) {
      try {
        await goalsApi.delete(id);
        onRefresh?.();
      } catch (err) {
        alert(err instanceof Error ? err.message : "Failed to delete goal");
      }
    }
  }

  const filtered = goals.filter((item) => {
    const isCompleted = Number(item.saved_amount) >= Number(item.target_amount);
    const matchTab =
      activeTab === "All Goals" ||
      (activeTab === "In Progress" && !isCompleted) ||
      (activeTab === "Completed" && isCompleted);
      
    const matchSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase());
    return matchTab && matchSearch;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden flex flex-col">
      {/* Tabs + Search row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 pt-4 pb-3 border-b border-border">
        {/* Tabs */}
        <div className="flex items-center border-b border-gray-100 sm:border-b-0 pb-1 sm:pb-0">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => { setActiveTab(tab); setPage(1); }}
              className={cn(
                "text-xs font-semibold px-4 py-2 border-b-2 transition-all duration-150 -mb-[13px] relative z-10",
                activeTab === tab
                  ? "border-indigo-600 text-indigo-600 font-bold"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Search + filter */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search goals..."
              className="pl-8 h-8 text-xs w-full sm:w-48"
            />
          </div>
          <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
            <Filter className="size-3.5" />
            <span className="hidden sm:inline">Filters</span>
          </Button>
          <button
            type="button"
            onClick={onAddGoal}
            className="inline-flex items-center gap-1 h-8 px-3 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors cursor-pointer"
          >
            <Plus className="size-3.5" /> Add Goal
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/70">
              <TableHead className="text-xs font-semibold">Goal Name</TableHead>
              <TableHead className="text-xs font-semibold">Target Amount</TableHead>
              <TableHead className="text-xs font-semibold">Saved Amount</TableHead>
              <TableHead className="text-xs font-semibold w-[200px]">Progress</TableHead>
              <TableHead className="text-xs font-semibold">Target Date</TableHead>
              <TableHead className="text-xs font-semibold">Priority</TableHead>
              <TableHead className="text-xs font-semibold text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginated.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-12 text-sm text-muted-foreground">
                  No goals found.
                </TableCell>
              </TableRow>
            ) : (
              paginated.map((item) => {
                const target = Number(item.target_amount);
                const saved = Number(item.saved_amount);
                const progressPct = target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 0;
                const isCompleted = saved >= target;
                
                const priorityStyles = getGoalPriorityStyles(item.priority);
                
                // Format target date
                const dateStr = item.target_date ? new Date(item.target_date).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric"
                }) : "N/A";

                return (
                  <TableRow key={item.id} className="hover:bg-slate-50/60 transition-colors">
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="size-8 rounded-full bg-slate-100 flex items-center justify-center shrink-0 text-base">
                          {renderGoalEmoji(item.icon)}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-foreground leading-tight">{item.name}</p>
                          <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">{item.category}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-xs font-bold text-foreground">
                      ₹{target.toLocaleString("en-IN")}.00
                    </TableCell>
                    <TableCell className="text-xs font-bold text-green-600">
                      ₹{saved.toLocaleString("en-IN")}.00
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex justify-between items-center text-[10px]">
                          <span className="font-bold text-foreground">{progressPct}%</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div
                            className={cn("h-full rounded-full transition-all duration-300", priorityStyles.bar)}
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="text-xs font-medium text-foreground">{dateStr}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {isCompleted ? "Completed" : "Active"}
                      </p>
                    </TableCell>
                    <TableCell>
                      <Badge className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-md shadow-none capitalize border-0", priorityStyles.badge)}>
                        {item.priority}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        {!isCompleted && onDeposit && (
                          <Button
                            onClick={() => onDeposit(item)}
                            className="h-7 px-2.5 text-[10px] font-bold bg-green-600 hover:bg-green-700 text-white cursor-pointer"
                          >
                            Deposit
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onEditGoal?.(item)}
                          className="size-7 text-muted-foreground hover:text-indigo-600 hover:bg-indigo-50"
                        >
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(item.id)}
                          className="size-7 text-red-500 hover:bg-red-50"
                        >
                          <Trash className="size-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-t border-border flex-wrap mt-auto">
        <p className="text-xs text-muted-foreground">
          Showing {filtered.length === 0 ? 0 : (page - 1) * pageSize + 1} to{" "}
          {Math.min(page * pageSize, filtered.length)} of {filtered.length} entries
        </p>
        <div className="flex items-center gap-2">
          <Select
            value={String(pageSize)}
            onValueChange={(v) => { setPageSize(Number(v)); setPage(1); }}
          >
            <SelectTrigger className="h-7 w-24 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PAGE_SIZE_OPTIONS.map((s) => (
                <SelectItem key={s} value={String(s)} className="text-xs">
                  {s} / page
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="icon"
              className="size-7"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              <ChevronLeft className="size-3.5" />
            </Button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <Button
                key={p}
                variant={page === p ? "default" : "outline"}
                size="icon"
                className={cn("size-7 text-xs", page === p ? "bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-600" : "")}
                onClick={() => setPage(p)}
              >
                {p}
              </Button>
            ))}
            <Button
              variant="outline"
              size="icon"
              className="size-7"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              <ChevronRight className="size-3.5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
