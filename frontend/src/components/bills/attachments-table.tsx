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
  Eye,
  DownloadCloud,
  Trash2,
  FileText,
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { attachments as attachmentsApi, storage as storageApi } from "@/lib/api";

const TABS = ["All Files", "Bills", "Receipts", "Documents", "Other"];

const CATEGORY_STYLES: Record<string, { bg: string; bgHex: string }> = {
  Bills: { bg: "bg-amber-50 text-amber-600", bgHex: "bg-opacity-10 bg-amber-50" },
  Receipts: { bg: "bg-emerald-50 text-emerald-600", bgHex: "bg-opacity-10 bg-emerald-50" },
  Documents: { bg: "bg-blue-50 text-blue-600", bgHex: "bg-opacity-10 bg-blue-50" },
  Other: { bg: "bg-gray-50 text-gray-600", bgHex: "bg-opacity-10 bg-gray-50" },
};

interface AttachmentEntry {
  id: string;
  raw_id: number;
  type: "event" | "transaction";
  fileName: string;
  category: "Bills" | "Receipts" | "Documents" | "Other";
  uploadedOn: string;
  size: string;
  linkedTo: string;
  url: string;
}

interface AttachmentsTableProps {
  reloadKey: number;
  onReload: () => void;
}

const PAGE_SIZE_OPTIONS = [5, 10, 20];

export function AttachmentsTable({ reloadKey, onReload }: AttachmentsTableProps) {
  const [attachmentsData, setAttachmentsData] = useState<AttachmentEntry[]>([]);
  const [activeTab, setActiveTab] = useState("All Files");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  useEffect(() => {
    attachmentsApi.list()
      .then((res) => setAttachmentsData(res))
      .catch((err) => console.error("Failed to load attachments list:", err));
  }, [reloadKey]);

  const handleDeleteAttachment = async (item: AttachmentEntry) => {
    if (!confirm(`Are you sure you want to delete attachment "${item.fileName}"?`)) return;
    try {
      await storageApi.detach(item.type, item.raw_id);
      onReload();
    } catch (err) {
      console.error("Failed to delete attachment:", err);
    }
  };

  const filtered = attachmentsData.filter((item) => {
    const matchTab =
      activeTab === "All Files" || item.category === activeTab;
    const matchSearch =
      item.fileName.toLowerCase().includes(search.toLowerCase()) ||
      item.linkedTo.toLowerCase().includes(search.toLowerCase());
    return matchTab && matchSearch;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const getFileIcon = (fileName: string) => {
    if (fileName.toLowerCase().endsWith(".pdf")) {
      return <FileText className="size-4 text-red-500" />;
    }
    return <ImageIcon className="size-4 text-emerald-500" />;
  };

  return (
    <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden mt-6">
      <div className="p-4 pb-0">
        <h2 className="text-base font-bold text-foreground">Attachments</h2>
      </div>

      {/* Tabs + Search row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 pt-3 pb-3 border-b border-border">
        {/* Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto scrollbar-hide flex-1">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => { setActiveTab(tab); setPage(1); }}
              className={cn(
                "text-xs font-medium px-3 py-1.5 rounded-md whitespace-nowrap transition-all duration-150 border cursor-pointer",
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
              placeholder="Search attachments..."
              className="pl-8 h-8 text-xs w-36 md:w-48"
            />
          </div>
          <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
            <Filter className="size-3.5" />
            <span className="hidden sm:inline">Filters</span>
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/70">
              <TableHead className="text-xs font-semibold">File Name</TableHead>
              <TableHead className="text-xs font-semibold">Category</TableHead>
              <TableHead className="text-xs font-semibold">Uploaded On</TableHead>
              <TableHead className="text-xs font-semibold">Size</TableHead>
              <TableHead className="text-xs font-semibold">Linked To</TableHead>
              <TableHead className="text-xs font-semibold text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginated.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-sm text-muted-foreground">
                  No attachments found.
                </TableCell>
              </TableRow>
            ) : (
              paginated.map((item) => {
                const catStyle = CATEGORY_STYLES[item.category] ?? CATEGORY_STYLES.Other;
                return (
                  <TableRow key={item.id} className="hover:bg-slate-50/60 transition-colors">
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <div className="size-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 border border-slate-200">
                          {getFileIcon(item.fileName)}
                        </div>
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-bold text-foreground hover:text-indigo-600 break-all"
                        >
                          {item.fileName}
                        </a>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={cn("text-[10px] font-medium px-2 py-0.5 rounded-md border-0 shadow-none", catStyle.bg)}>
                        {item.category}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs font-medium text-muted-foreground">{item.uploadedOn}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs font-bold text-foreground">{item.size}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs font-medium text-indigo-600">
                        {item.linkedTo}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noreferrer"
                          title="View Attachment"
                          className="inline-flex items-center justify-center size-7 text-muted-foreground hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
                        >
                          <Eye className="size-3.5" />
                        </a>
                        <a
                          href={item.url}
                          download
                          title="Download Attachment"
                          className="inline-flex items-center justify-center size-7 text-muted-foreground hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors"
                        >
                          <DownloadCloud className="size-3.5" />
                        </a>
                        <Button
                          variant="ghost"
                          size="icon"
                          title="Delete Attachment"
                          onClick={() => handleDeleteAttachment(item)}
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
    </div>
  );
}
