"use client";

import { Building2, Smartphone, Wallet, MoreVertical, Plus, ArrowLeftRight, Edit, Trash } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Account, accounts as accountsApi } from "@/lib/api";
import { getAccountIcon, getAccountColorStyles } from "./account-balance-header";

interface AccountsListProps {
  accounts: Account[];
  onAddAccount?: () => void;
  onTransfer?: (defaultFromId?: string) => void;
  onEditAccount?: (account: Account) => void;
  onRefresh?: () => void;
}

export function AccountsList({ accounts, onAddAccount, onTransfer, onEditAccount, onRefresh }: AccountsListProps) {
  async function handleDelete(id: number) {
    if (confirm("Are you sure you want to delete this account? All associated transactions will be permanently deleted.")) {
      try {
        await accountsApi.delete(id);
        onRefresh?.();
      } catch (err) {
        alert(err instanceof Error ? err.message : "Failed to delete account");
      }
    }
  }

  return (
    <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <h3 className="text-sm font-semibold">Accounts List</h3>
        <button
          onClick={() => onTransfer?.()}
          className="inline-flex items-center gap-1 text-[10px] font-semibold text-indigo-600 hover:bg-indigo-50 px-2 py-1 rounded-md transition-colors cursor-pointer"
        >
          <ArrowLeftRight className="size-3" />
          Transfer
        </button>
      </div>

      {/* Account rows */}
      <div className="divide-y divide-border">
        {accounts.length > 0 ? (
          accounts.map((acc) => {
            const styles = getAccountColorStyles(acc.color);
            return (
              <div key={acc.id} className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50/60 transition-colors">
                <div
                  className="size-9 rounded-xl flex items-center justify-center shrink-0"
                  style={styles.bg}
                >
                  {getAccountIcon(acc.icon)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-xs font-semibold leading-tight">{acc.name}</p>
                    <Badge
                      className="text-[10px] font-medium px-1.5 py-0.5 rounded border-0 h-auto"
                      style={styles.badge}
                    >
                      {acc.type}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-tight mt-0.5 truncate">
                    {acc.account_number ? `No: ${acc.account_number}` : acc.description || "Active Wallet"}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-bold">
                    ₹{Number(acc.balance).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                  <p className="text-[11px] text-muted-foreground">Available</p>
                </div>

                {/* Actions dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger
                    className="size-7 rounded-lg inline-flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors shrink-0 cursor-pointer outline-none"
                    aria-label="Account options"
                  >
                    <MoreVertical className="size-4" />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onSelect={() => onTransfer?.(String(acc.id))} className="text-xs gap-2">
                      <ArrowLeftRight className="size-3.5" /> Transfer from here
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => onEditAccount?.(acc)} className="text-xs gap-2">
                      <Edit className="size-3.5" /> Edit Account
                    </DropdownMenuItem>
                    <DropdownMenuItem onSelect={() => handleDelete(acc.id)} className="text-xs text-red-500 gap-2">
                      <Trash className="size-3.5" /> Delete Account
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            );
          })
        ) : (
          <div className="px-4 py-8 text-center text-xs text-muted-foreground">
            No accounts found. Click the button below to add your first account.
          </div>
        )}
      </div>

      {/* Add New Account dashed button */}
      <div className="px-4 pb-4 pt-3">
        <button
          onClick={onAddAccount}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl border-2 border-dashed border-border text-xs font-medium text-muted-foreground hover:border-indigo-300 hover:text-indigo-600 hover:bg-indigo-50 transition-all duration-150 cursor-pointer"
        >
          <Plus className="size-4" />
          Add New Account
        </button>
      </div>
    </div>
  );
}

export function AccountsListSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden animate-pulse">
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <div className="h-4 bg-slate-100 rounded w-24" />
        <div className="h-6 bg-slate-100 rounded w-16" />
      </div>
      <div className="divide-y divide-border">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 px-4 py-3">
            <div className="size-9 rounded-xl bg-slate-100 shrink-0" />
            <div className="flex-1 space-y-2 min-w-0">
              <div className="flex items-center gap-2">
                <div className="h-3.5 bg-slate-100 rounded w-20" />
                <div className="h-4 bg-slate-100 rounded w-12" />
              </div>
              <div className="h-3 bg-slate-100 rounded w-28" />
            </div>
            <div className="space-y-1.5 text-right shrink-0">
              <div className="h-4 bg-slate-100 rounded w-16 ml-auto" />
              <div className="h-3 bg-slate-100 rounded w-10 ml-auto" />
            </div>
            <div className="size-7 bg-slate-100 rounded-lg shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
}
