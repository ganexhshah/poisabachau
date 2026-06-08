"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MonthlyGoal } from "./monthly-goal";
import { useAuth } from "@/lib/auth-context";
import {
  LayoutDashboard,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Wallet,
  HandCoins,
  Paperclip,
  BarChart3,
  LayoutGrid,
  CalendarDays,
  Target,
  Settings,
  Menu,
  ChevronDown,
  LogOut,
  User,
} from "lucide-react";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/income", label: "Income", icon: TrendingUp },
  { href: "/dashboard/expenses", label: "Expenses", icon: TrendingDown },
  { href: "/dashboard/savings", label: "Savings", icon: PiggyBank },
  { href: "/dashboard/accounts", label: "Accounts", icon: Wallet },
  { href: "/dashboard/credit", label: "Credit (Given/Take)", icon: HandCoins },
  { href: "/dashboard/bills", label: "Bills & Attachments", icon: Paperclip },
  { href: "/dashboard/reports", label: "Reports", icon: BarChart3 },
  { href: "/dashboard/categories", label: "Categories", icon: LayoutGrid },
  { href: "/dashboard/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/dashboard/goals", label: "Goals", icon: Target },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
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

  return (
    <aside className="w-[220px] shrink-0 hidden md:flex flex-col h-screen bg-white border-r border-border">
      {/* Logo */}
      <div className="flex items-center justify-between px-4 py-4 shrink-0">
        <div className="flex items-center gap-2">
          <div className="size-9 rounded-xl bg-indigo-600 flex items-center justify-center shadow">
            <span className="text-white font-bold text-sm">PT</span>
          </div>
          <div>
            <p className="text-sm font-bold leading-tight text-foreground">
              PaisaTrack
            </p>
            <p className="text-[10px] text-muted-foreground leading-tight">
              Track. Save. Grow.
            </p>
          </div>
        </div>
        <button
          className="text-muted-foreground hover:text-foreground transition-colors"
          aria-label="Toggle sidebar"
        >
          <Menu className="size-4" />
        </button>
      </div>

      {/* Nav */}
      <ScrollArea className="flex-1 px-2">
        <nav className="space-y-0.5 py-2">
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all duration-150",
                  isActive
                    ? "bg-indigo-50 text-indigo-700 font-semibold border-l-[3px] border-indigo-600 rounded-l-none pl-[calc(0.75rem-3px)]"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon className="size-4 shrink-0" />
                <span className="truncate">{label}</span>
              </Link>
            );
          })}
        </nav>
      </ScrollArea>

      {/* Monthly Goal */}
      <MonthlyGoal />

      {/* User Profile */}
      <DropdownMenu>
        <DropdownMenuTrigger className="flex items-center gap-2 px-4 py-3 border-t border-border hover:bg-muted/50 transition-colors w-full text-left cursor-pointer outline-none">
          <Avatar className="size-8 shrink-0">
            {user?.avatar && <img src={user.avatar} alt={user.name} className="size-8 rounded-full object-cover" />}
            {!user?.avatar && (
              <AvatarFallback className="bg-indigo-100 text-indigo-700 text-xs font-semibold">
                {getInitials(user?.name)}
              </AvatarFallback>
            )}
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold truncate">{user?.name || "Loading..."}</p>
            <p className="text-[10px] text-muted-foreground truncate">
              {user?.email || ""}
            </p>
          </div>
          <ChevronDown className="size-3.5 text-muted-foreground shrink-0" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <Link href="/dashboard/profile">
            <DropdownMenuItem className="gap-2 cursor-pointer">
              <User className="size-4" /> Profile
            </DropdownMenuItem>
          </Link>
          <Link href="/dashboard/settings">
            <DropdownMenuItem className="gap-2 cursor-pointer">
              <Settings className="size-4" /> Settings
            </DropdownMenuItem>
          </Link>
          <DropdownMenuItem className="gap-2 text-red-500 focus:text-red-500 cursor-pointer" onClick={() => logout()}>
            <LogOut className="size-4" /> Log out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </aside>
  );
}
