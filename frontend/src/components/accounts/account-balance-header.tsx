"use client";

import { TrendingUp, Eye } from "lucide-react";
import { Building2, Smartphone, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";
import { Account } from "@/lib/api";

export const getAccountIcon = (iconName?: string) => {
  switch (iconName?.toLowerCase()) {
    case "bank":
      return <Building2 className="size-5" />;
    case "cash":
      return <Wallet className="size-5" />;
    case "esewa":
      return <Smartphone className="size-5" />;
    case "khalti":
      return <span className="font-bold text-sm">K</span>;
    default:
      return <Wallet className="size-5" />;
  }
};

export function getAccountColorStyles(colorHex?: string) {
  const defaultColor = "#4f46e5"; // Indigo
  const color = colorHex || defaultColor;
  return {
    bg: { backgroundColor: `${color}15`, color: color },
    border: { borderLeftColor: color },
    badge: { backgroundColor: `${color}15`, color: color },
    text: { color: color },
    solidBg: { backgroundColor: color, color: "#ffffff" }
  };
}

interface AccountBalanceHeaderProps {
  accounts: Account[];
}

export function AccountBalanceHeader({ accounts }: AccountBalanceHeaderProps) {
  const total = accounts.reduce((s, w) => s + Number(w.balance), 0);

  return (
    <div className="bg-white rounded-xl border border-border shadow-sm p-5 space-y-4">
      {/* Big balance */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-sm font-semibold text-muted-foreground">Total Balance</h3>
            <Eye className="size-4 text-muted-foreground cursor-pointer hover:text-foreground transition-colors" />
          </div>
          <p className="text-3xl md:text-4xl font-bold tracking-tight">
            ₹{total.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <p className="text-xs text-muted-foreground mt-1">Across {accounts.length} Accounts</p>
        </div>
        <div className="flex flex-col items-end shrink-0">
          <div className="flex items-center gap-1 text-green-500 font-semibold text-sm">
            <TrendingUp className="size-4" />
            12.45%
          </div>
          <p className="text-xs text-muted-foreground">vs last month</p>
        </div>
      </div>

      {/* Wallet breakdown cards */}
      {accounts.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {accounts.map((w) => {
            const styles = getAccountColorStyles(w.color);
            const percent = total > 0 ? Math.round((Number(w.balance) / total) * 1000) / 10 : 0;
            return (
              <div
                key={w.id}
                className="rounded-xl border-l-4 border border-border p-3 hover:shadow-md transition-all cursor-pointer"
                style={styles.border}
              >
                <div
                  className="size-8 rounded-lg flex items-center justify-center mb-2"
                  style={styles.bg}
                >
                  {getAccountIcon(w.icon)}
                </div>
                <p className="text-xs text-muted-foreground leading-tight truncate">{w.name}</p>
                <p className="text-base font-bold mt-0.5 truncate">
                  ₹{Number(w.balance).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{percent}% of total</p>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground py-2">No accounts created yet. Click "Add Account" to get started.</p>
      )}
    </div>
  );
}

export function AccountBalanceHeaderSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-border shadow-sm p-5 space-y-4 animate-pulse">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="h-3.5 bg-slate-100 rounded w-24" />
          <div className="h-9 bg-slate-100 rounded w-48" />
          <div className="h-3 bg-slate-100 rounded w-32" />
        </div>
        <div className="space-y-2 flex flex-col items-end shrink-0">
          <div className="h-4 bg-slate-100 rounded w-12" />
          <div className="h-3 bg-slate-100 rounded w-16" />
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="rounded-xl border border-border p-3 space-y-2">
            <div className="size-8 rounded-lg bg-slate-100" />
            <div className="h-3 bg-slate-100 rounded w-16" />
            <div className="h-4.5 bg-slate-100 rounded w-20" />
            <div className="h-2.5 bg-slate-100 rounded w-12" />
          </div>
        ))}
      </div>
    </div>
  );
}
