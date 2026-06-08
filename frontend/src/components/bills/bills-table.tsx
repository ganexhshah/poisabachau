"use client";

import { useState, useEffect } from "react";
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
  Eye,
  DownloadCloud,
  Building2,
  Smartphone,
  CreditCard,
  Wifi,
  FileText,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  SmartphoneIcon,
  ShieldAlert,
  Wallet,
  CheckCircle2,
  Pencil,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { events as eventsApi, CalendarEvent } from "@/lib/api";
import { AddEventDialog } from "@/components/calendar/add-event-dialog";

const TABS = ["All Bills", "Due Soon", "Overdue", "Paid"];

const CATEGORY_STYLES: Record<string, { bg: string; text: string; label: string; icon: React.ReactNode }> = {
  Utilities: { bg: "bg-amber-50", text: "text-amber-600", label: "Utilities", icon: <Lightbulb className="size-3.5 text-amber-500" /> },
  Internet: { bg: "bg-purple-50", text: "text-purple-600", label: "Internet", icon: <Wifi className="size-3.5 text-purple-500" /> },
  Mobile: { bg: "bg-green-50", text: "text-green-600", label: "Mobile", icon: <SmartphoneIcon className="size-3.5 text-green-500" /> },
  Insurance: { bg: "bg-blue-50", text: "text-blue-600", label: "Insurance", icon: <ShieldAlert className="size-3.5 text-blue-500" /> },
  Other: { bg: "bg-gray-50", text: "text-gray-600", label: "Other", icon: <FileText className="size-3.5 text-gray-500" /> },
};

const PAYMENT_METHODS: Record<string, { icon: React.ReactNode; bg: string; color: string }> = {
  "Bank Account": {
    icon: <Building2 className="size-3.5" />,
    bg: "bg-blue-100",
    color: "text-blue-600",
  },
  eSewa: {
    icon: <Smartphone className="size-3.5" />,
    bg: "bg-green-100",
    color: "text-green-600",
  },
  Khalti: {
    icon: <Smartphone className="size-3.5" />,
    bg: "bg-purple-100",
    color: "text-purple-600",
  },
  Cash: {
    icon: <Wallet className="size-3.5" />,
    bg: "bg-green-100",
    color: "text-green-600",
  },
};

function getCategoryStyle(catName?: string) {
  if (!catName) return CATEGORY_STYLES.Other;
  const name = catName.toLowerCase();
  if (name.includes("utility") || name.includes("bill") || name.includes("light")) {
    return CATEGORY_STYLES.Utilities;
  }
  if (name.includes("internet") || name.includes("wifi") || name.includes("net")) {
    return CATEGORY_STYLES.Internet;
  }
  if (name.includes("mobile") || name.includes("phone")) {
    return CATEGORY_STYLES.Mobile;
  }
  if (name.includes("insurance") || name.includes("life")) {
    return CATEGORY_STYLES.Insurance;
  }
  return {
    bg: "bg-slate-50",
    text: "text-slate-600",
    label: catName,
    icon: <FileText className="size-3.5 text-slate-500" />
  };
}

function getPaymentMethodInfo(acc?: any) {
  if (!acc) return null;
  const type = acc.type;
  const method = PAYMENT_METHODS[type] || {
    icon: <CreditCard className="size-3.5" />,
    bg: "bg-slate-100",
    color: "text-slate-600"
  };
  return {
    name: acc.name,
    detail: acc.account_number ? `XXXX ${acc.account_number.slice(-4)}` : undefined,
    ...method
  };
}

interface BillsTableProps {
  reloadKey: number;
  onReload: () => void;
}

const PAGE_SIZE_OPTIONS = [5, 10, 20];

export function BillsTable({ reloadKey, onReload }: BillsTableProps) {
  const [bills, setBills] = useState<CalendarEvent[]>([]);
  const [activeTab, setActiveTab] = useState("All Bills");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [editingBill, setEditingBill] = useState<CalendarEvent | null>(null);

  useEffect(() => {
    eventsApi.list("type=Bill")
      .then((res) => setBills(res))
      .catch((err) => console.error("Failed to fetch bills list:", err));
  }, [reloadKey]);

  const handleMarkAsPaid = async (bill: CalendarEvent) => {
    try {
      await eventsApi.update(bill.id, {
        ...bill,
        is_paid: true,
      });
      onReload();
    } catch (err) {
      console.error("Failed to mark bill as paid:", err);
    }
  };

  const handleDeleteBill = async (id: number) => {
    if (!confirm("Are you sure you want to delete this bill?")) return;
    try {
      await eventsApi.delete(id);
      onReload();
    } catch (err) {
      console.error("Failed to delete bill:", err);
    }
  };

  const processedBills = bills.map((bill) => {
    const dueDate = new Date(bill.date + "T00:00:00");
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diffTime = dueDate.getTime() - today.getTime();
    const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    let status: "Due Soon" | "Overdue" | "Paid" = "Due Soon";
    if (bill.is_paid) {
      status = "Paid";
    } else if (daysRemaining < 0) {
      status = "Overdue";
    }

    return {
      ...bill,
      daysRemaining,
      status,
    };
  });

  const filtered = processedBills.filter((item) => {
    const matchSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      (item.provider && item.provider.toLowerCase().includes(search.toLowerCase())) ||
      (item.category && item.category.name.toLowerCase().includes(search.toLowerCase()));

    const matchTab =
      activeTab === "All Bills" ||
      (activeTab === "Due Soon" && item.status === "Due Soon") ||
      (activeTab === "Overdue" && item.status === "Overdue") ||
      (activeTab === "Paid" && item.status === "Paid");

    return matchSearch && matchTab;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden mt-4">
      {/* Tabs + Search row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 pt-4 pb-3 border-b border-border">
        {/* Tabs */}
        <div className="flex items-center border-b border-gray-100 sm:border-b-0 pb-2 sm:pb-0">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => { setActiveTab(tab); setPage(1); }}
              className={cn(
                "text-xs font-semibold px-4 py-2 border-b-2 transition-all duration-150 -mb-[9px] relative z-10 cursor-pointer",
                activeTab === tab
                  ? "border-indigo-600 text-indigo-600 font-bold"
                  : "border-transparent text-muted-foreground hover:text-foreground"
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
              placeholder="Search bills..."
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
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/70">
              <TableHead className="w-10 text-xs font-semibold">#</TableHead>
              <TableHead className="text-xs font-semibold">Bill Name</TableHead>
              <TableHead className="text-xs font-semibold">Category</TableHead>
              <TableHead className="text-xs font-semibold">Due Date</TableHead>
              <TableHead className="text-xs font-semibold">Amount</TableHead>
              <TableHead className="text-xs font-semibold">Status</TableHead>
              <TableHead className="text-xs font-semibold hidden md:table-cell">Payment Method</TableHead>
              <TableHead className="text-xs font-semibold hidden lg:table-cell">Attachment</TableHead>
              <TableHead className="text-xs font-semibold text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginated.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-12 text-sm text-muted-foreground">
                  No bills found.
                </TableCell>
              </TableRow>
            ) : (
              paginated.map((item, idx) => {
                const catStyle = getCategoryStyle(item.category?.name);
                const payInfo = getPaymentMethodInfo(item.account);
                const rowNum = (page - 1) * pageSize + idx + 1;

                // Status Badge classes
                let statusBg = "bg-green-50 text-green-600";
                if (item.status === "Due Soon") statusBg = "bg-amber-50 text-amber-600";
                if (item.status === "Overdue") statusBg = "bg-red-50 text-red-600";

                // Days remaining helper
                let dateSub = "";
                if (item.status === "Paid") {
                  dateSub = "Paid";
                } else if (item.daysRemaining > 0) {
                  dateSub = `${item.daysRemaining} days left`;
                } else if (item.daysRemaining === 0) {
                  dateSub = `Due today`;
                } else if (item.daysRemaining < 0) {
                  dateSub = `${Math.abs(item.daysRemaining)} days overdue`;
                }

                // Format due date nicely
                const formattedDueDate = new Date(item.date + "T00:00:00").toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric"
                });

                return (
                  <TableRow key={item.id} className="hover:bg-slate-50/60 transition-colors">
                    <TableCell className="text-xs text-muted-foreground font-medium">{rowNum}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <div className={cn("size-8 rounded-lg flex items-center justify-center shrink-0 bg-opacity-10", catStyle.bg)}>
                          {catStyle.icon}
                        </div>
                        <div>
                          <p className="text-xs font-bold leading-tight text-foreground">{item.name}</p>
                          {item.provider && (
                            <p className="text-[11px] text-muted-foreground leading-tight">{item.provider}</p>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={cn("text-[10px] font-medium px-2 py-0.5 rounded-md border-0 shadow-none", catStyle.bg, catStyle.text)}>
                        {catStyle.label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <p className="text-xs font-medium">{formattedDueDate}</p>
                      <p
                        className={cn(
                          "text-[10px] font-medium leading-tight",
                          item.status === "Paid"
                            ? "text-green-500"
                            : item.status === "Due Soon"
                            ? "text-amber-500"
                            : "text-red-500"
                        )}
                      >
                        {dateSub}
                      </p>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm font-bold text-foreground">
                        ₹{item.amount ? Number(item.amount).toLocaleString("en-IN") : "0"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-md border-0 shadow-none", statusBg)}>
                        {item.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      {payInfo ? (
                        <div className="flex items-center gap-2">
                          <div className={cn("size-7 rounded-lg flex items-center justify-center shrink-0", payInfo.bg, payInfo.color)}>
                            {payInfo.icon}
                          </div>
                          <div>
                            <p className="text-xs font-medium leading-tight">{payInfo.name}</p>
                            {payInfo.detail && (
                              <p className="text-[10px] text-muted-foreground leading-tight">{payInfo.detail}</p>
                            )}
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="hidden lg:table-cell">
                      {item.attachment ? (
                        <a href={item.attachment} target="_blank" rel="noreferrer" className="size-10 rounded-lg bg-slate-100 flex items-center justify-center cursor-pointer hover:bg-slate-200 transition-colors border border-dashed border-gray-200">
                          <FileText className="size-4 text-red-500" />
                        </a>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        {!item.is_paid && (
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Mark as Paid"
                            onClick={() => handleMarkAsPaid(item)}
                            className="size-7 text-muted-foreground hover:text-green-600 hover:bg-green-50"
                          >
                            <CheckCircle2 className="size-3.5 text-green-500" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Edit Bill"
                          onClick={() => setEditingBill(item)}
                          className="size-7 text-muted-foreground hover:text-indigo-600 hover:bg-indigo-50"
                        >
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Delete Bill"
                          onClick={() => handleDeleteBill(item.id)}
                          className="size-7 text-muted-foreground hover:text-red-500 hover:bg-red-50"
                        >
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

      {/* Edit Bill Dialog */}
      <AddEventDialog
        isOpen={editingBill !== null}
        onOpenChange={(open) => { if (!open) setEditingBill(null); }}
        eventToEdit={editingBill}
        onSuccess={onReload}
      />
    </div>
  );
}
