"use client";

import { useEffect, useState } from "react";
import { ArrowLeftRight, Bell, Plus, CalendarDays, ChevronDown, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AccountBalanceHeader } from "@/components/accounts/account-balance-header";
import { AccountsList } from "@/components/accounts/accounts-list";
import { AccountSummaryChart } from "@/components/accounts/account-summary-chart";
import { RecentAccountTransactions } from "@/components/accounts/recent-account-transactions";
import { AddAccountDialog } from "@/components/accounts/add-account-dialog";
import { TransferMoneySheet } from "@/components/accounts/transfer-money-sheet";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { accounts as accountsApi, Account } from "@/lib/api";

export default function AccountsPage() {
  const [isAddOpen,      setIsAddOpen]      = useState(false);
  const [isTransferOpen, setIsTransferOpen] = useState(false);
  
  const [accountsList,   setAccountsList]   = useState<Account[]>([]);
  const [isLoading,      setIsLoading]      = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [transferFromId, setTransferFromId] = useState<string>("");

  const fetchAccounts = async () => {
    try {
      const data = await accountsApi.list();
      setAccountsList(data);
    } catch (err) {
      console.error("Failed to load accounts:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, [refreshTrigger]);

  const handleRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  const openAddDialog = () => {
    setEditingAccount(null);
    setIsAddOpen(true);
  };

  const openEditDialog = (account: Account) => {
    setEditingAccount(account);
    setIsAddOpen(true);
  };

  const openTransferSheet = (defaultFromId?: string) => {
    setTransferFromId(defaultFromId || "");
    setIsTransferOpen(true);
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-screen bg-slate-50">
        <div className="flex flex-col items-center gap-2">
          <div className="size-10 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin" />
          <span className="text-xs font-semibold text-muted-foreground">Loading accounts...</span>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* ── Custom header with both buttons ── */}
      <header className="flex items-center justify-between px-4 md:px-6 py-3 md:py-4 bg-white border-b border-border shrink-0 gap-3 flex-wrap">
        {/* Left: title + breadcrumb */}
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight">Accounts</h1>
          <nav className="flex items-center gap-1 mt-0.5">
            <Link href="/dashboard" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
              Dashboard
            </Link>
            <ChevronRight className="size-3 text-muted-foreground" />
            <span className="text-xs text-foreground font-medium">Accounts</span>
          </nav>
        </div>

        {/* Right: date + buttons + bell */}
        <div className="flex items-center gap-2 md:gap-3">
          {/* Date range picker */}
          <DropdownMenu>
            <DropdownMenuTrigger className="hidden sm:flex items-center gap-2 text-sm font-medium border border-input rounded-md px-3 py-2 bg-background hover:bg-accent cursor-pointer select-none outline-none">
              <CalendarDays className="size-4 text-muted-foreground" />
              <span className="hidden md:inline">Today</span>
              <ChevronDown className="size-3.5 text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>Today</DropdownMenuItem>
              <DropdownMenuItem>This Week</DropdownMenuItem>
              <DropdownMenuItem>This Month</DropdownMenuItem>
              <DropdownMenuItem>Last Month</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Transfer Money button */}
          <button
            type="button"
            onClick={() => openTransferSheet()}
            className="inline-flex items-center gap-1.5 text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 font-semibold text-xs md:text-sm h-9 px-3 md:px-4 rounded-md cursor-pointer outline-none transition-colors"
          >
            <ArrowLeftRight className="size-4" />
            <span className="hidden sm:inline">Transfer</span>
          </button>

          {/* Add Account button */}
          <button
            type="button"
            onClick={openAddDialog}
            className="inline-flex items-center gap-1.5 text-white bg-violet-600 hover:bg-violet-700 shadow font-semibold text-xs md:text-sm h-9 px-3 md:px-4 rounded-md cursor-pointer outline-none transition-colors"
          >
            <Plus className="size-4" />
            <span className="hidden sm:inline">Add Account</span>
            <span className="sm:hidden">Add</span>
          </button>

          {/* Notifications */}
          <div className="relative">
            <Button variant="outline" size="icon" className="relative size-9">
              <Bell className="size-4" />
            </Button>
            <Badge className="absolute -top-1.5 -right-1.5 size-5 flex items-center justify-center p-0 text-[10px] bg-red-500 border-white border-2">
              0
            </Badge>
          </div>
        </div>
      </header>

      <div className="space-y-4 min-w-0 p-3 md:p-5">
        {/* Total balance + wallet cards */}
        <AccountBalanceHeader accounts={accountsList} />

        {/* Accounts list + Summary chart */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7">
            <AccountsList
              accounts={accountsList}
              onAddAccount={openAddDialog}
              onTransfer={openTransferSheet}
              onEditAccount={openEditDialog}
              onRefresh={handleRefresh}
            />
          </div>
          <div className="lg:col-span-5">
            <AccountSummaryChart accounts={accountsList} />
          </div>
        </div>

        {/* Recent Transactions */}
        <RecentAccountTransactions refreshTrigger={refreshTrigger} />
      </div>

      {/* ── Dialogs / Sheets ── */}
      <AddAccountDialog
        isOpen={isAddOpen}
        onOpenChange={setIsAddOpen}
        editingAccount={editingAccount}
        onSuccess={handleRefresh}
      />
      <TransferMoneySheet
        isOpen={isTransferOpen}
        onOpenChange={setIsTransferOpen}
        accounts={accountsList}
        defaultFrom={transferFromId}
        onSuccess={handleRefresh}
      />
    </>
  );
}
