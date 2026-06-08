"use client";

import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { transactions as transactionsApi, Transaction } from "@/lib/api";
import { getAccountIcon, getAccountColorStyles } from "./account-balance-header";

interface RecentAccountTransactionsProps {
  refreshTrigger?: number;
}

export function RecentAccountTransactions({ refreshTrigger = 0 }: RecentAccountTransactionsProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchTransactions() {
      try {
        const res = await transactionsApi.list();
        const txList = Array.isArray(res) ? res : (res && Array.isArray((res as any).data) ? (res as any).data : []);
        // Get the first 5 transactions
        setTransactions(txList.slice(0, 5));
      } catch (err) {
        console.error("Failed to load transactions:", err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchTransactions();
  }, [refreshTrigger]);

  function formatTxType(type: string) {
    switch (type) {
      case "income": return "Income";
      case "expense": return "Expense";
      case "saving": return "Saving";
      case "transfer": return "Transfer";
      case "credit_given": return "Credit Given";
      case "credit_taken": return "Credit Taken";
      default: return type;
    }
  }

  function getTxAmountStyles(type: string) {
    switch (type) {
      case "income":
      case "credit_taken":
        return "text-green-600";
      case "expense":
      case "saving":
      case "credit_given":
        return "text-red-500";
      default:
        return "text-slate-600";
    }
  }

  function getTxAmountPrefix(type: string) {
    switch (type) {
      case "income":
      case "credit_taken":
        return "+";
      case "expense":
      case "saving":
      case "credit_given":
        return "-";
      default:
        return "";
    }
  }

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl border border-border shadow-sm p-8 text-center">
        <div className="size-6 mx-auto rounded-full border-2 border-indigo-600 border-t-transparent animate-spin mb-2" />
        <span className="text-xs text-muted-foreground">Loading recent transactions...</span>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <h3 className="text-sm font-semibold">Recent Transactions</h3>
        <Link href="/dashboard/income" className="flex items-center gap-1 text-xs text-indigo-600 font-medium hover:underline">
          View All Transactions <ArrowRight className="size-3" />
        </Link>
      </div>

      <div className="overflow-x-auto">
        {transactions.length > 0 ? (
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-slate-50/70 border-y border-border">
                <th className="text-left px-4 py-2.5 font-semibold text-muted-foreground">Date & Time</th>
                <th className="text-left px-4 py-2.5 font-semibold text-muted-foreground">Account</th>
                <th className="text-left px-4 py-2.5 font-semibold text-muted-foreground">Description</th>
                <th className="text-left px-4 py-2.5 font-semibold text-muted-foreground">Type</th>
                <th className="text-right px-4 py-2.5 font-semibold text-muted-foreground">Amount</th>
                <th className="text-right px-4 py-2.5 font-semibold text-muted-foreground">Account Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {transactions.map((tx) => {
                const acc = (tx as any).account;
                const styles = getAccountColorStyles(acc?.color);
                
                // Format Date
                const dateStr = tx.date ? new Date(tx.date).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric"
                }) : "";

                return (
                  <tr key={tx.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium">{dateStr}</p>
                      <p className="text-muted-foreground text-[11px]">{tx.time || "N/A"}</p>
                    </td>
                    <td className="px-4 py-3">
                      {acc ? (
                        <div className="flex items-center gap-2">
                          <div
                            className="size-7 rounded-lg flex items-center justify-center"
                            style={styles.bg}
                          >
                            {getAccountIcon(acc.icon)}
                          </div>
                          <span className="font-medium">{acc.name}</span>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">N/A</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{tx.description || "No description"}</td>
                    <td className="px-4 py-3">
                      <Badge
                        className="text-[10px] font-medium px-2 py-0.5 rounded border-0 h-auto"
                        style={styles?.badge || {}}
                      >
                        {formatTxType(tx.type)}
                      </Badge>
                    </td>
                    <td className={`px-4 py-3 text-right font-bold ${getTxAmountStyles(tx.type)}`}>
                      {getTxAmountPrefix(tx.type)}₹{Number(tx.amount).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="px-4 py-3 text-right font-medium">
                      {acc ? `₹${Number(acc.balance).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : "N/A"}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <div className="px-4 py-8 text-center text-xs text-muted-foreground">
            No transactions found.
          </div>
        )}
      </div>

      <div className="border-t border-border px-4 py-3">
        <Link href="/dashboard/income" className="flex items-center justify-center gap-1 text-xs text-indigo-600 font-medium hover:underline">
          View All Transactions <ArrowRight className="size-3" />
        </Link>
      </div>
    </div>
  );
}
