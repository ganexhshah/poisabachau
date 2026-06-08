"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Search, Filter, Download, Pencil, Trash2, Eye, Calendar, Users, Clock, CheckCircle2, AlertTriangle } from "lucide-react";
import { CreditMiniStat } from "./credit-mini-stat";
import { cn } from "@/lib/utils";

interface CreditGaveEntry {
  id: number;
  initials: string;
  name: string;
  phone: string;
  amount: number;
  dateGiven: string;
  dueDate: string;
  status: "Pending" | "Overdue" | "Received";
  amountReceived: number;
  remaining: number;
}

const gaveData: CreditGaveEntry[] = [
  { id: 1, initials: "RS", name: "Rohit Sharma", phone: "9841234567", amount: 2000, dateGiven: "May 20, 2024", dueDate: "May 30, 2024", status: "Pending", amountReceived: 500, remaining: 1500 },
  { id: 2, initials: "AS", name: "Amit Singh", phone: "9999876543", amount: 3000, dateGiven: "May 18, 2024", dueDate: "May 28, 2024", status: "Overdue", amountReceived: 0, remaining: 3000 },
  { id: 3, initials: "NP", name: "Neha Pandey", phone: "9812345678", amount: 2500, dateGiven: "May 15, 2024", dueDate: "May 22, 2024", status: "Overdue", amountReceived: 250, remaining: 2250 },
  { id: 4, initials: "VK", name: "Vikas Kumar", phone: "9876543210", amount: 1750, dateGiven: "May 10, 2024", dueDate: "May 20, 2024", status: "Received", amountReceived: 1750, remaining: 0 },
  { id: 5, initials: "SK", name: "Sunil KC", phone: "9861234567", amount: 3500, dateGiven: "May 05, 2024", dueDate: "May 15, 2024", status: "Received", amountReceived: 3500, remaining: 0 },
];

const STATUS_STYLES: Record<string, { bg: string; text: string; icon: React.ReactNode }> = {
  Pending:  { bg: "bg-yellow-50", text: "text-yellow-600", icon: <Clock className="size-3" /> },
  Overdue:  { bg: "bg-red-50",    text: "text-red-500",    icon: <AlertTriangle className="size-3" /> },
  Received: { bg: "bg-green-50",  text: "text-green-600",  icon: <CheckCircle2 className="size-3" /> },
};

const AVATAR_COLORS = ["bg-blue-100 text-blue-700", "bg-violet-100 text-violet-700", "bg-pink-100 text-pink-700", "bg-amber-100 text-amber-700", "bg-teal-100 text-teal-700"];

export function CreditGaveSection() {
  const [search, setSearch] = useState("");

  const totalGiven    = gaveData.reduce((s, d) => s + d.amount, 0);
  const totalPending  = gaveData.filter(d => d.status !== "Received").reduce((s, d) => s + d.remaining, 0);
  const totalReceived = gaveData.reduce((s, d) => s + d.amountReceived, 0);
  const overdue       = gaveData.filter(d => d.status === "Overdue").reduce((s, d) => s + d.remaining, 0);

  const filtered = gaveData.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    d.phone.includes(search)
  );

  return (
    <div className="space-y-4">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h3 className="text-sm font-semibold">
          You Gave Credit <span className="text-muted-foreground font-normal">(People Owe You)</span>
        </h3>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
            <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or phone..." className="pl-8 h-8 text-xs w-44 md:w-56" />
          </div>
          <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs"><Filter className="size-3.5" /><span className="hidden sm:inline">Filters</span></Button>
          <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs"><Download className="size-3.5" /><span className="hidden sm:inline">Export</span></Button>
        </div>
      </div>

      {/* Mini stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <CreditMiniStat label="Total Given" value={`₹${totalGiven.toLocaleString()}.00`} sub="5 Transactions" icon={<Users className="size-5" />} iconBg="bg-blue-100" iconColor="text-blue-600" />
        <CreditMiniStat label="Total Pending" value={`₹${totalPending.toLocaleString()}.00`} sub="3 Transactions" icon={<Clock className="size-5" />} iconBg="bg-yellow-100" iconColor="text-yellow-600" valueColor="text-yellow-600" />
        <CreditMiniStat label="Total Received" value={`₹${totalReceived.toLocaleString()}.00`} sub="2 Transactions" icon={<CheckCircle2 className="size-5" />} iconBg="bg-green-100" iconColor="text-green-600" valueColor="text-green-600" />
        <CreditMiniStat label="Overdue Amount" value={`₹${overdue.toLocaleString()}.00`} sub="2 Transactions" icon={<AlertTriangle className="size-5" />} iconBg="bg-red-100" iconColor="text-red-500" valueColor="text-red-500" />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50/70">
                <TableHead className="w-10 text-xs font-semibold">#</TableHead>
                <TableHead className="text-xs font-semibold">Person</TableHead>
                <TableHead className="text-xs font-semibold">Amount</TableHead>
                <TableHead className="text-xs font-semibold hidden sm:table-cell">Date Given</TableHead>
                <TableHead className="text-xs font-semibold hidden sm:table-cell">Due Date</TableHead>
                <TableHead className="text-xs font-semibold">Status</TableHead>
                <TableHead className="text-xs font-semibold hidden md:table-cell">Amt. Received</TableHead>
                <TableHead className="text-xs font-semibold hidden md:table-cell">Remaining</TableHead>
                <TableHead className="text-xs font-semibold text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((item, idx) => {
                const st = STATUS_STYLES[item.status];
                return (
                  <TableRow key={item.id} className="hover:bg-slate-50/60 transition-colors">
                    <TableCell className="text-xs text-muted-foreground font-medium">{idx + 1}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <div className={cn("size-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0", AVATAR_COLORS[idx % AVATAR_COLORS.length])}>
                          {item.initials}
                        </div>
                        <div>
                          <p className="text-xs font-semibold leading-tight">{item.name}</p>
                          <p className="text-[11px] text-muted-foreground">{item.phone}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell><span className="text-sm font-bold">₹{item.amount.toLocaleString()}.00</span></TableCell>
                    <TableCell className="text-xs hidden sm:table-cell">{item.dateGiven}</TableCell>
                    <TableCell className="text-xs hidden sm:table-cell">{item.dueDate}</TableCell>
                    <TableCell>
                      <Badge className={cn("text-[10px] font-medium px-2 py-0.5 rounded border-0 h-auto flex items-center gap-1 w-fit", st.bg, st.text)}>
                        {st.icon}{item.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs font-semibold text-green-600 hidden md:table-cell">₹{item.amountReceived.toLocaleString()}.00</TableCell>
                    <TableCell className="text-xs font-semibold text-orange-500 hidden md:table-cell">₹{item.remaining.toLocaleString()}.00</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" className="size-7 text-muted-foreground hover:text-blue-600 hover:bg-blue-50"><Eye className="size-3.5" /></Button>
                        <Button variant="ghost" size="icon" className="size-7 text-muted-foreground hover:text-indigo-600 hover:bg-indigo-50"><Pencil className="size-3.5" /></Button>
                        <Button variant="ghost" size="icon" className="size-7 text-muted-foreground hover:text-green-600 hover:bg-green-50"><Calendar className="size-3.5" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
        <div className="px-4 py-3 border-t border-border">
          <p className="text-xs text-muted-foreground">Showing 1 to {filtered.length} of {filtered.length} entries</p>
        </div>
      </div>
    </div>
  );
}
