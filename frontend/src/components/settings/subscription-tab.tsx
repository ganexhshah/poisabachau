"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Crown, Check, AlertCircle, FileText, Download } from "lucide-react";
import { cn } from "@/lib/utils";

interface Invoice {
  id: number;
  date: string;
  period: string;
  amount: number;
  status: "Paid" | "Refunded" | "Failed";
}

const invoices: Invoice[] = [
  { id: 1, date: "May 23, 2024", period: "May 23 – Jun 23", amount: 199, status: "Paid" },
  { id: 2, date: "Apr 23, 2024", period: "Apr 23 – May 23", amount: 199, status: "Paid" },
  { id: 3, date: "Mar 23, 2024", period: "Mar 23 – Apr 23", amount: 199, status: "Paid" },
];

export function SubscriptionTab() {
  return (
    <div className="space-y-4">
      {/* 1. Plans Comparison Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Free Plan */}
        <Card className="shadow-sm border border-border">
          <CardContent className="p-5 flex flex-col justify-between h-full space-y-5">
            <div className="space-y-3">
              <div>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Free Starter</p>
                <p className="text-2xl font-black text-foreground mt-1">₹0 <span className="text-xs font-normal text-muted-foreground">/ month</span></p>
              </div>
              <p className="text-[11px] text-muted-foreground leading-relaxed">Basic utilities for solo expense entry.</p>
              <div className="border-t border-slate-100 my-2" />
              <ul className="space-y-2 text-[11px] font-semibold text-muted-foreground">
                <li className="flex items-center gap-1.5"><Check className="size-3.5 text-green-500 shrink-0" /> Up to 50 transactions/mo</li>
                <li className="flex items-center gap-1.5"><Check className="size-3.5 text-green-500 shrink-0" /> 2 categories</li>
                <li className="flex items-center gap-1.5"><Check className="size-3.5 text-green-500 shrink-0" /> Local backups</li>
              </ul>
            </div>
            <Button variant="outline" size="sm" className="w-full h-8 text-xs font-semibold hover:bg-slate-50 cursor-pointer" disabled>
              Current Plan
            </Button>
          </CardContent>
        </Card>

        {/* Premium Plan */}
        <Card className="shadow-sm border-2 border-indigo-600 bg-indigo-50/10 relative overflow-hidden">
          <div className="absolute right-0 top-0 bg-indigo-600 text-white font-bold text-[8px] uppercase tracking-wider px-2 py-0.5 rounded-bl">Active</div>
          <CardContent className="p-5 flex flex-col justify-between h-full space-y-5">
            <div className="space-y-3">
              <div>
                <p className="text-xs font-bold text-indigo-700 uppercase tracking-wider flex items-center gap-1">
                  <Crown className="size-3 text-indigo-600" />
                  Premium Pro
                </p>
                <p className="text-2xl font-black text-foreground mt-1">₹199 <span className="text-xs font-normal text-muted-foreground">/ month</span></p>
              </div>
              <p className="text-[11px] text-muted-foreground leading-relaxed">Advanced data visualizations, unlimited category counts, and attachments sync.</p>
              <div className="border-t border-indigo-100 my-2" />
              <ul className="space-y-2 text-[11px] font-semibold text-foreground">
                <li className="flex items-center gap-1.5"><Check className="size-3.5 text-indigo-600 shrink-0" /> Unlimited transactions</li>
                <li className="flex items-center gap-1.5"><Check className="size-3.5 text-indigo-600 shrink-0" /> Unlimited Categories</li>
                <li className="flex items-center gap-1.5"><Check className="size-3.5 text-indigo-600 shrink-0" /> Receipt image scanning</li>
                <li className="flex items-center gap-1.5"><Check className="size-3.5 text-indigo-600 shrink-0" /> Google Drive sync</li>
              </ul>
            </div>
            <Button size="sm" className="w-full h-8 text-xs bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer">
              Manage Billing
            </Button>
          </CardContent>
        </Card>

        {/* Business Plan */}
        <Card className="shadow-sm border border-border">
          <CardContent className="p-5 flex flex-col justify-between h-full space-y-5">
            <div className="space-y-3">
              <div>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Business Max</p>
                <p className="text-2xl font-black text-foreground mt-1">₹499 <span className="text-xs font-normal text-muted-foreground">/ month</span></p>
              </div>
              <p className="text-[11px] text-muted-foreground leading-relaxed">Multi-user account links, export formats customization, and dedicated support.</p>
              <div className="border-t border-slate-100 my-2" />
              <ul className="space-y-2 text-[11px] font-semibold text-muted-foreground">
                <li className="flex items-center gap-1.5"><Check className="size-3.5 text-green-500 shrink-0" /> Up to 5 user logs</li>
                <li className="flex items-center gap-1.5"><Check className="size-3.5 text-green-500 shrink-0" /> Custom CSV/JSON templates</li>
                <li className="flex items-center gap-1.5"><Check className="size-3.5 text-green-500 shrink-0" /> Priority Helpdesk</li>
              </ul>
            </div>
            <Button variant="outline" size="sm" className="w-full h-8 text-xs font-semibold hover:bg-slate-50 cursor-pointer">
              Upgrade Tier
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* 2. Billing & Renewal Timeline */}
      <Card className="shadow-sm">
        <CardContent className="p-5 md:p-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
              <AlertCircle className="size-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-foreground">Auto-Renewal is Active</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">Your Premium Plan will renew automatically on June 23, 2024 charging ₹199.00.</p>
            </div>
          </div>
          <Button variant="outline" size="sm" className="h-8 text-[10px] font-bold text-red-500 border-red-200 hover:bg-red-50 hover:text-red-600 shrink-0 cursor-pointer shadow-sm">
            Cancel Subscription
          </Button>
        </CardContent>
      </Card>

      {/* 3. Invoice History */}
      <Card className="shadow-sm">
        <CardContent className="p-5 md:p-6 space-y-4">
          <div>
            <h2 className="text-base font-bold text-foreground">Invoice History</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Review previous monthly subscription transactions and download receipts.</p>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/70">
                  <TableHead className="text-[10px] font-bold">Transaction Date</TableHead>
                  <TableHead className="text-[10px] font-bold">Billing Period</TableHead>
                  <TableHead className="text-[10px] font-bold">Amount</TableHead>
                  <TableHead className="text-[10px] font-bold">Status</TableHead>
                  <TableHead className="text-[10px] font-bold text-right">Receipt</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoices.map((inv) => (
                  <TableRow key={inv.id}>
                    <TableCell className="text-xs font-semibold text-foreground flex items-center gap-2">
                      <FileText className="size-3.5 text-muted-foreground" />
                      <span>{inv.date}</span>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground font-medium">{inv.period}</TableCell>
                    <TableCell className="text-xs text-foreground font-bold">₹{inv.amount.toLocaleString()}.00</TableCell>
                    <TableCell>
                      <Badge className="text-[9px] font-bold px-2 py-0.5 rounded bg-green-50 text-green-700 border-0 shadow-none">
                        {inv.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" className="size-7 text-indigo-600 hover:bg-indigo-50">
                        <Download className="size-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
