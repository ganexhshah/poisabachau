"use client";

import { useEffect, useState } from "react";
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
  Trash2,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { categories as categoriesApi, Category } from "@/lib/api";

const TABS = ["Expense", "Income", "Transfer"];

const PAGE_SIZE_OPTIONS = [10, 20, 50];

interface CategoriesTableProps {
  categoriesList: Category[];
  isLoading: boolean;
  onRefresh: () => void;
}

export function CategoriesTable({ categoriesList, isLoading, onRefresh }: CategoriesTableProps) {
  const [activeTab, setActiveTab] = useState<"Expense" | "Income" | "Transfer">("Expense");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  async function handleDelete(id: number) {
    if (confirm("Are you sure you want to delete this category?")) {
      try {
        await categoriesApi.delete(id);
        onRefresh();
      } catch (err) {
        alert(err instanceof Error ? err.message : "Failed to delete category");
      }
    }
  }

  const filtered = categoriesList.filter((item) => {
    const itemType = item.type?.toLowerCase();
    let matchTab = false;
    
    if (activeTab === "Expense") {
      matchTab = itemType === "expense" || itemType === "both";
    } else if (activeTab === "Income") {
      matchTab = itemType === "income" || itemType === "both";
    } else if (activeTab === "Transfer") {
      matchTab = itemType === "saving" || itemType === "credit" || itemType === "transfer";
    }
    
    const matchSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      (item.description || "").toLowerCase().includes(search.toLowerCase());
    return matchTab && matchSearch;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl border border-border shadow-sm p-12 text-center">
        <div className="size-8 mx-auto rounded-full border-4 border-indigo-600 border-t-transparent animate-spin mb-3" />
        <span className="text-xs text-muted-foreground">Loading categories...</span>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden h-full flex flex-col justify-between">
      <div>
        {/* Tabs + Search row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 pt-4 pb-3 border-b border-border">
          {/* Tabs */}
          <div className="flex items-center border-b border-gray-100 sm:border-b-0 pb-1 sm:pb-0">
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => { setActiveTab(tab as any); setPage(1); }}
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

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search categories..."
              className="pl-8 h-8 text-xs w-full sm:w-48"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50/70">
                <TableHead className="w-10 text-xs font-semibold">#</TableHead>
                <TableHead className="text-xs font-semibold">Category Name</TableHead>
                <TableHead className="text-xs font-semibold">Type</TableHead>
                <TableHead className="text-xs font-semibold">Description</TableHead>
                <TableHead className="text-xs font-semibold">Status</TableHead>
                <TableHead className="text-xs font-semibold text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginated.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12 text-sm text-muted-foreground">
                    No categories found.
                  </TableCell>
                </TableRow>
              ) : (
                paginated.map((item, idx) => {
                  const rowNum = (page - 1) * pageSize + idx + 1;
                  const isUserCreated = item.user_id !== null;
                  
                  let typeBadge = "bg-red-50 text-red-600 border border-red-100";
                  if (item.type === "income") typeBadge = "bg-green-50 text-green-600 border border-green-100";
                  if (item.type === "transfer" || item.type === "saving" || item.type === "credit") {
                    typeBadge = "bg-blue-50 text-blue-600 border border-blue-100";
                  }

                  return (
                    <TableRow key={item.id} className="hover:bg-slate-50/60 transition-colors">
                      <TableCell className="text-xs text-muted-foreground font-medium">{rowNum}</TableCell>
                      <TableCell className="text-xs font-bold text-foreground capitalize">
                        <div className="flex items-center gap-1.5">
                          {item.icon && <span className="text-sm select-none">{item.icon}</span>}
                          <span>{item.name}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-md border shadow-none capitalize", typeBadge)}>
                          {item.type}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {item.description || "System category"}
                      </TableCell>
                      <TableCell>
                        <Badge className={cn(
                          "text-[10px] font-semibold px-2 py-0.5 rounded-md border-0 shadow-none",
                          isUserCreated ? "bg-indigo-50 text-indigo-600" : "bg-slate-100 text-slate-500"
                        )}>
                          {isUserCreated ? "Custom" : "Default"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          {isUserCreated ? (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(item.id)}
                              className="size-7 text-red-500 hover:bg-red-50"
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          ) : (
                            <span className="text-[10px] text-muted-foreground px-2">Read-only</span>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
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
