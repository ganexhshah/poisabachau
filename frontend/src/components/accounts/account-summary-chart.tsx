"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { ChevronRight, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import { Account } from "@/lib/api";
import { getAccountIcon, getAccountColorStyles } from "./account-balance-header";

interface AccountSummaryChartProps {
  accounts: Account[];
}

export function AccountSummaryChart({ accounts }: AccountSummaryChartProps) {
  const total = accounts.reduce((s, d) => s + Number(d.balance), 0);

  const accountsData = accounts.map((acc) => {
    const balance = Number(acc.balance);
    const percent = total > 0 ? Math.round((balance / total) * 1000) / 10 : 0;
    return {
      id: acc.id,
      name: acc.name,
      value: balance,
      percent: percent,
      color: acc.color || "#4F46E5",
      icon: acc.icon,
    };
  });

  // Sort by balance desc to find the top account
  const sortedAccounts = [...accountsData].sort((a, b) => b.value - a.value);
  const topAccount = sortedAccounts[0];

  return (
    <div className="bg-white rounded-xl border border-border shadow-sm p-5 space-y-5">
      {/* Donut chart */}
      <div>
        <h3 className="text-sm font-semibold mb-4">Account Summary</h3>
        {accounts.length > 0 ? (
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative shrink-0">
              <ResponsiveContainer width={160} height={160}>
                <PieChart>
                  <Pie
                    data={accountsData}
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={76}
                    paddingAngle={2}
                    dataKey="value"
                    strokeWidth={0}
                  >
                    {accountsData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v) => [`₹${Number(v).toLocaleString("en-IN")}`, ""]}
                    contentStyle={{ fontSize: 12, borderRadius: 8 }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <p className="text-base font-bold leading-tight truncate max-w-[100px] text-center">
                  ₹{total.toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                </p>
                <p className="text-[10px] text-muted-foreground">Total Balance</p>
              </div>
            </div>
            <div className="flex-1 w-full space-y-2">
              {accountsData.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="size-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="text-xs text-muted-foreground truncate max-w-[120px]">{item.name}</span>
                  </div>
                  <span className="text-xs font-semibold">
                    ₹{item.value.toLocaleString("en-IN")}{" "}
                    <span className="text-[10px] text-muted-foreground font-normal">({item.percent}%)</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground py-4 text-center">No balance summary available.</p>
        )}
      </div>

      {/* Top Account */}
      {topAccount && topAccount.value > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Trophy className="size-4 text-amber-500" />
            <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Top Account</h4>
          </div>
          {(() => {
            const styles = getAccountColorStyles(topAccount.color);
            return (
              <div className="flex items-center gap-3 p-3 rounded-xl border border-border hover:bg-slate-50 cursor-pointer transition-colors">
                <div
                  className="size-9 rounded-xl flex items-center justify-center shrink-0"
                  style={styles.bg}
                >
                  {getAccountIcon(topAccount.icon)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold truncate">{topAccount.name}</p>
                  <p className="text-xs text-muted-foreground">
                    ₹{topAccount.value.toLocaleString("en-IN")} ({topAccount.percent}%)
                  </p>
                </div>
                <ChevronRight className="size-4 text-muted-foreground" />
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}

export function AccountSummaryChartSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-border shadow-sm p-5 space-y-5 animate-pulse">
      <div>
        <div className="h-4 bg-slate-100 rounded w-32 mb-4" />
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="size-40 rounded-full bg-slate-100 shrink-0" />
          <div className="flex-1 w-full space-y-2.5">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="size-2.5 rounded-full bg-slate-100 shrink-0" />
                  <div className="h-3 bg-slate-100 rounded w-16" />
                </div>
                <div className="h-3 bg-slate-100 rounded w-20" />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div>
        <div className="h-3 bg-slate-100 rounded w-20 mb-2" />
        <div className="h-14 bg-slate-100 rounded-xl" />
      </div>
    </div>
  );
}
