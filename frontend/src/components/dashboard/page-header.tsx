"use client";

import { useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Bell, CalendarDays, ChevronDown, Plus, ChevronRight, LogOut, Settings, User } from "lucide-react";
import { AddTransactionSheet, TransactionType } from "@/components/dashboard/add-transaction-sheet";
import { useAuth } from "@/lib/auth-context";

export interface PageHeaderProps {
  title: string;
  breadcrumb?: { label: string; href: string }[];
  ctaLabel: string;
  ctaColorClass?: string;
  ctaHoverClass?: string;
  onCtaClick?: () => void;
}

export function PageHeader({
  title,
  breadcrumb = [],
  ctaLabel,
  ctaColorClass = "bg-indigo-600",
  ctaHoverClass = "hover:bg-indigo-700",
  onCtaClick,
}: PageHeaderProps) {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const { user, logout } = useAuth();

  const getInitials = (n?: string) => {
    if (!n) return "PT";
    return n
      .split(" ")
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "PT";
  };

  // Infer default transaction type and allowed types from the page title
  let defaultType: TransactionType = "Expense";
  let allowedTypes: TransactionType[] | undefined = undefined;
  const t = title.toLowerCase();

  if (t.includes("income")) {
    defaultType = "Income";
    allowedTypes = ["Income"];
  } else if (t.includes("expense")) {
    defaultType = "Expense";
    allowedTypes = ["Expense"];
  } else if (t.includes("saving")) {
    // Savings page → Savings type only
    defaultType = "Savings";
    allowedTypes = ["Savings"];
  } else if (t.includes("credit")) {
    // Credit page → Credit Given / Credit Taken
    defaultType = "Credit Given";
    allowedTypes = ["Credit Given", "Credit Taken"];
  } else if (t.includes("account")) {
    // Accounts page → Transfer between accounts
    defaultType = "Transfer";
    allowedTypes = ["Transfer"];
  } else if (t.includes("goal")) {
    // Goals page → deposit savings toward a goal
    defaultType = "Savings";
    allowedTypes = ["Savings"];
  } else if (t.includes("bill")) {
    // Bills & Attachments → record a bill/expense
    defaultType = "Expense";
    allowedTypes = ["Expense"];
  } else if (t.includes("calendar")) {
    // Calendar → add any type of transaction
    defaultType = "Expense";
    allowedTypes = undefined;
  } else if (t.includes("report")) {
    // Reports → add any type of transaction
    defaultType = "Expense";
    allowedTypes = undefined;
  } else if (t.includes("categor")) {
    // Categories → add any type of transaction
    defaultType = "Expense";
    allowedTypes = undefined;
  }

  return (
    <header className="flex items-center justify-between px-4 md:px-6 py-3 md:py-4 bg-white border-b border-border shrink-0 gap-3 flex-wrap">
      {/* Left: title + breadcrumb */}
      <div>
        <h1 className="text-xl md:text-2xl font-bold tracking-tight">{title}</h1>
        {breadcrumb.length > 0 && (
          <nav className="flex items-center gap-1 mt-0.5">
            {breadcrumb.map((crumb, i) => (
              <span key={crumb.href} className="flex items-center gap-1">
                {i > 0 && <ChevronRight className="size-3 text-muted-foreground" />}
                <Link
                  href={crumb.href}
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  {crumb.label}
                </Link>
              </span>
            ))}
            <ChevronRight className="size-3 text-muted-foreground" />
            <span className="text-xs text-foreground font-medium">{title}</span>
          </nav>
        )}
      </div>

      {/* Right: date + CTA + bell */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* Date range picker */}
        <DropdownMenu>
          <DropdownMenuTrigger className="hidden sm:flex items-center gap-2 text-sm font-medium border border-input rounded-md px-3 py-2 bg-background hover:bg-accent cursor-pointer select-none outline-none">
            <CalendarDays className="size-4 text-muted-foreground" />
            <span className="hidden md:inline">May 1 – May 23, 2024</span>
            <ChevronDown className="size-3.5 text-muted-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>Today</DropdownMenuItem>
            <DropdownMenuItem>This Week</DropdownMenuItem>
            <DropdownMenuItem>This Month</DropdownMenuItem>
            <DropdownMenuItem>Last Month</DropdownMenuItem>
            <DropdownMenuItem>This Year</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* CTA — direct click opens the sheet */}
        <button
          type="button"
          onClick={onCtaClick || (() => setIsAddOpen(true))}
          className={`inline-flex items-center gap-1.5 text-white shadow font-semibold text-xs md:text-sm h-9 px-3 md:px-4 rounded-md cursor-pointer outline-none transition-colors ${ctaColorClass} ${ctaHoverClass}`}
        >
          <Plus className="size-4" />
          <span className="hidden sm:inline">{ctaLabel}</span>
          <span className="sm:hidden">Add</span>
        </button>

        {/* Notifications */}
        <Link href="/dashboard/notifications" className="relative">
          <Button variant="outline" size="icon" className="relative size-9">
            <Bell className="size-4" />
          </Button>
          <Badge className="absolute -top-1.5 -right-1.5 size-5 flex items-center justify-center p-0 text-[10px] bg-red-500 border-white border-2">
            3
          </Badge>
        </Link>

        {/* Profile Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-1.5 focus:outline-none cursor-pointer">
            <Avatar className="size-9 border border-border shadow-sm rounded-full bg-slate-100">
              {user?.avatar && <img src={user.avatar} alt={user.name} className="size-9 rounded-full object-cover" />}
              {!user?.avatar && (
                <AvatarFallback className="bg-indigo-100 text-indigo-700 text-xs font-semibold">
                  {getInitials(user?.name)}
                </AvatarFallback>
              )}
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 mt-1.5 rounded-xl">
            <div className="flex items-center gap-2 p-2 border-b border-border">
              <Avatar className="size-9">
                {user?.avatar && <img src={user.avatar} alt={user.name} className="size-9 rounded-full object-cover" />}
                {!user?.avatar && (
                  <AvatarFallback className="bg-indigo-100 text-indigo-700 text-xs font-semibold">
                    {getInitials(user?.name)}
                  </AvatarFallback>
                )}
              </Avatar>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-bold text-foreground truncate">{user?.name || "Loading..."}</span>
                <span className="text-[10px] text-muted-foreground truncate">{user?.email || ""}</span>
              </div>
            </div>
            <Link href="/dashboard/profile">
              <DropdownMenuItem className="gap-2 cursor-pointer text-xs font-semibold mt-1">
                <User className="size-4 text-muted-foreground" /> Profile
              </DropdownMenuItem>
            </Link>
            <Link href="/dashboard/settings">
              <DropdownMenuItem className="gap-2 cursor-pointer text-xs font-semibold">
                <Settings className="size-4 text-muted-foreground" /> Settings
              </DropdownMenuItem>
            </Link>
            <DropdownMenuItem 
              className="gap-2 text-red-500 focus:text-red-500 cursor-pointer text-xs font-semibold border-t border-slate-50 mt-1" 
              onClick={() => logout()}
            >
              <LogOut className="size-4" /> Log out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Global Add Transaction Sheet */}
      <AddTransactionSheet
        isOpen={isAddOpen}
        onOpenChange={setIsAddOpen}
        defaultType={defaultType}
        allowedTypes={allowedTypes}
      />
    </header>
  );
}
