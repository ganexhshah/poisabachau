"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Bell, CalendarDays, ChevronDown, Plus, LogOut, Settings, User } from "lucide-react";
import { AddTransactionSheet } from "@/components/dashboard/add-transaction-sheet";
import { useAuth } from "@/lib/auth-context";

export function DashboardHeader() {
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState("");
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

  useEffect(() => {
    setCurrentDate(
      new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    );
  }, []);

  return (
    <header className="flex items-center justify-between px-4 md:px-6 py-3 md:py-4 bg-white border-b border-border shrink-0 gap-3">
      {/* Title */}
      <div>
        <h1 className="text-xl md:text-2xl font-bold tracking-tight">Dashboard</h1>
        <div className="text-xs md:text-sm text-muted-foreground mt-0.5 hidden sm:flex items-center gap-1">
          <span>Welcome back,</span>
          {user ? (
            <span className="font-semibold text-foreground">{user.name}!</span>
          ) : (
            <span className="inline-block h-3.5 bg-slate-200 rounded w-16 animate-pulse" />
          )}
          <span>👋</span>
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* Date Picker — hidden on small screens */}
        <DropdownMenu>
          <DropdownMenuTrigger className="hidden sm:flex items-center gap-2 text-sm font-medium border border-input rounded-md px-3 py-2 bg-background hover:bg-accent cursor-pointer select-none outline-none">
            <CalendarDays className="size-4 text-muted-foreground" />
            <span className="hidden md:inline">{currentDate || "Loading..."}</span>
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

        {/* Add Transaction */}
        <Button
          onClick={() => setIsAddOpen(true)}
          className="gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white shadow font-medium text-xs md:text-sm h-9 px-3 md:px-4 cursor-pointer"
        >
          <Plus className="size-4" />
          <span className="hidden sm:inline">Add Transaction</span>
          <span className="sm:hidden">Add</span>
        </Button>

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
        defaultType="Expense"
      />
    </header>
  );
}

