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
  Filter,
  Download,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Briefcase,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { AddTransactionSheet } from "@/components/dashboard/add-transaction-sheet";
import { Transaction, transactions as transactionsApi } from "@/lib/api";
import { getAccountColorStyles, getAccountIcon } from "../accounts/account-balance-header";

const CATEGORY_STYLES: Record<string, { bg: string; text: string; label: string }> = {
  Freelance: { bg: "bg-blue-50", text: "text-blue-600", label: "Freelance" },
  Salary: { bg: "bg-green-50", text: "text-green-600", label: "Salary" },
  Gift: { bg: "bg-purple-50", text: "text-purple-600", label: "Gift" },
  Business: { bg: "bg-orange-50", text: "text-orange-600", label: "Business" },
  Other: { bg: "bg-gray-50", text: "text-gray-600", label: "Other" },
};

const PAGE_SIZE_OPTIONS = [10, 20, 50];

export interface IncomeTableProps {
  onRefresh?: () => void;
}

export function IncomeTable({ onRefresh }: IncomeTableProps) {
  const [activeTab, setActiveTab] = useState("All Income");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  
  const [incomeList, setIncomeList] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [isAddOpen, setIsAddOpen] = useState(false);

  const fetchIncome = async () => {
    try {
      const res = await transactionsApi.list("type=income");
      const txList = Array.isArray(res) ? res : (res && Array.isArray((res as any).data) ? (res as any).data : []);
      setIncomeList(txList);
    } catch (err) {
      console.error("Failed to load income transactions:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchIncome();
  }, [refreshTrigger]);

  const handleRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
    onRefresh?.();
  };

  async function handleDelete(id: number) {
    if (confirm("Are you sure you want to delete this transaction? This will adjust your account balance back.")) {
      try {
        await transactionsApi.delete(id);
        handleRefresh();
      } catch (err) {
        alert(err instanceof Error ? err.message : "Failed to delete transaction");
      }
    }
  }

  // Categories list extracted from dynamic transactions for the tab filter
  const dynamicCategories = Array.from(
    new Set(incomeList.map((item) => (item.category as any)?.name).filter(Boolean))
  );
  
  const tabs = ["All Income", ...dynamicCategories];

  const filtered = incomeList.filter((item) => {
    const itemCat = (item.category as any)?.name || "Other";
    const matchTab = activeTab === "All Income" || itemCat === activeTab;
    
    const matchSearch =
      (item.description || "").toLowerCase().includes(search.toLowerCase()) ||
      itemCat.toLowerCase().includes(search.toLowerCase());
    return matchTab && matchSearch;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);



  return (
    <>
      <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
        {/* Tabs + Search row */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 px-4 pt-4 pb-3 border-b border-border">
          {/* Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide flex-1">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => { setActiveTab(tab); setPage(1); }}
                className={cn(
                  "text-xs font-medium px-3 py-1.5 rounded-md whitespace-nowrap transition-all duration-150 border",
                  activeTab === tab
                    ? "bg-indigo-50 text-indigo-700 border-indigo-200 font-semibold"
                    : "text-muted-foreground border-transparent hover:bg-muted hover:text-foreground"
                )}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Search + actions */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="Search income..."
                className="pl-8 h-8 text-xs w-36 md:w-48"
              />
            </div>
            <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
              <Filter className="size-3.5" />
              <span className="hidden sm:inline">Filters</span>
            </Button>
            <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
              <Download className="size-3.5" />
              <span className="hidden sm:inline">Export</span>
            </Button>
            <Button
              size="sm"
              onClick={() => setIsAddOpen(true)}
              className="h-8 gap-1.5 text-xs bg-green-600 hover:bg-green-700 text-white cursor-pointer animate-in duration-200"
            >
              <Plus className="size-3.5" />
              <span className="hidden sm:inline">Add Income</span>
            </Button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50/70">
                <TableHead className="w-10 text-xs font-semibold">#</TableHead>
                <TableHead className="text-xs font-semibold">Description</TableHead>
                <TableHead className="text-xs font-semibold">Category</TableHead>
                <TableHead className="text-xs font-semibold">Amount</TableHead>
                <TableHead className="text-xs font-semibold">Date & Time</TableHead>
                <TableHead className="text-xs font-semibold hidden md:table-cell">Account</TableHead>
                <TableHead className="text-xs font-semibold text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, idx) => (
                  <TableRow key={idx} className="animate-pulse">
                    <TableCell><div className="h-4 bg-slate-100 rounded w-4" /></TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <div className="size-8 rounded-lg bg-slate-100 shrink-0" />
                        <div className="space-y-1.5 flex-1">
                          <div className="h-3 bg-slate-100 rounded w-28" />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell><div className="h-4 bg-slate-100 rounded w-16" /></TableCell>
                    <TableCell><div className="h-4 bg-slate-100 rounded w-20" /></TableCell>
                    <TableCell>
                      <div className="space-y-1.5">
                        <div className="h-3 bg-slate-100 rounded w-24" />
                        <div className="h-2.5 bg-slate-100 rounded w-12" />
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="size-7 rounded-lg bg-slate-100 shrink-0" />
                        <div className="space-y-1 flex-1">
                          <div className="h-3 bg-slate-100 rounded w-16" />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-right"><div className="h-7 bg-slate-100 rounded w-7 ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : paginated.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12 text-sm text-muted-foreground">
                    No income records found.
                  </TableCell>
                </TableRow>
              ) : (
                paginated.map((item, idx) => {
                  const itemCat = (item.category as any)?.name || "Other";
                  const catStyle = CATEGORY_STYLES[itemCat] ?? { bg: "bg-slate-50", text: "text-slate-600", label: itemCat };
                  const acc = (item as any).account;
                  const rowNum = (page - 1) * pageSize + idx + 1;
                  
                  // Format Date
                  const dateStr = item.date ? new Date(item.date).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric"
                  }) : "";

                  return (
                    <TableRow key={item.id} className="hover:bg-slate-50/60 transition-colors">
                      <TableCell className="text-xs text-muted-foreground font-medium">{rowNum}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          <div className="size-8 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0">
                            <Briefcase className="size-3.5 text-indigo-500" />
                          </div>
                          <div>
                            <p className="text-xs font-semibold leading-tight">{item.description || "Income Deposit"}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={cn("text-[10px] font-medium px-2 py-0.5 rounded-md border-0 capitalize shadow-none", catStyle.bg, catStyle.text)}>
                          {catStyle.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className="text-sm font-bold text-green-600">₹{Number(item.amount).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                      </TableCell>
                      <TableCell>
                        <p className="text-xs font-medium">{dateStr}</p>
                        <p className="text-[11px] text-muted-foreground">{item.time || "N/A"}</p>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        {acc ? (
                          <div className="flex items-center gap-2">
                            <div
                              className="size-7 rounded-lg flex items-center justify-center"
                              style={getAccountColorStyles(acc.color).bg}
                            >
                              {getAccountIcon(acc.icon)}
                            </div>
                            <div>
                              <p className="text-xs font-medium leading-tight">{acc.name}</p>
                              <p className="text-[11px] text-muted-foreground leading-tight">
                                {acc.account_number ? `No: ${acc.account_number}` : acc.type}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => handleDelete(item.id)} className="size-7 text-red-500 hover:bg-red-50">
                            <Trash2 className="size-3.5" />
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
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-t border-border flex-wrap">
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
              {Array.from({ length: Math.min(totalPages, 3) }, (_, i) => i + 1).map((p) => (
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

      {/* Add Income Sheet */}
      <AddTransactionSheet
        isOpen={isAddOpen}
        onOpenChange={setIsAddOpen}
        defaultType="Income"
        allowedTypes={["Income"]}
        onSuccess={handleRefresh}
      />
    </>
  );
}
