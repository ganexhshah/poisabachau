"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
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
  MoreHorizontal,
} from "lucide-react";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ScrollArea } from "@/components/ui/scroll-area";

const primaryNavItems = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/dashboard/income", label: "Income", icon: TrendingUp },
  { href: "/dashboard/expenses", label: "Expenses", icon: TrendingDown },
  { href: "/dashboard/accounts", label: "Accounts", icon: Wallet },
];

const allNavItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/income", label: "Income", icon: TrendingUp },
  { href: "/dashboard/expenses", label: "Expenses", icon: TrendingDown },
  { href: "/dashboard/savings", label: "Savings", icon: PiggyBank },
  { href: "/dashboard/accounts", label: "Accounts", icon: Wallet },
  { href: "/dashboard/credit", label: "Credit", icon: HandCoins },
  { href: "/dashboard/bills", label: "Bills", icon: Paperclip },
  { href: "/dashboard/reports", label: "Reports", icon: BarChart3 },
  { href: "/dashboard/categories", label: "Categories", icon: LayoutGrid },
  { href: "/dashboard/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/dashboard/goals", label: "Goals", icon: Target },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-border">
      <div className="flex items-center justify-around px-2 py-1">
        {/* Primary nav links */}
        {primaryNavItems.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-all duration-200 min-w-[60px]",
                isActive
                  ? "text-indigo-600"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <div
                className={cn(
                  "relative flex items-center justify-center size-8 rounded-xl transition-all duration-200",
                  isActive ? "bg-indigo-50" : ""
                )}
              >
                <Icon className="size-[18px]" />
                {isActive && (
                  <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 size-1 rounded-full bg-indigo-600" />
                )}
              </div>
              <span
                className={cn(
                  "text-[10px] font-medium leading-none",
                  isActive ? "text-indigo-600 font-semibold" : ""
                )}
              >
                {label}
              </span>
            </Link>
          );
        })}

        {/* More sheet */}
        <Sheet>
          <SheetTrigger
            className={cn(
              "flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl transition-all duration-200 min-w-[60px] outline-none text-muted-foreground hover:text-foreground"
            )}
          >
            <div className="relative flex items-center justify-center size-8 rounded-xl transition-all duration-200">
              <MoreHorizontal className="size-[18px]" />
            </div>
            <span className="text-[10px] font-medium leading-none">More</span>
          </SheetTrigger>

          <SheetContent side="bottom" className="rounded-t-2xl px-4 pb-8">
            <SheetHeader className="pb-3">
              <SheetTitle className="text-sm font-semibold text-left">
                All Pages
              </SheetTitle>
            </SheetHeader>
            <ScrollArea className="max-h-[60vh]">
              <div className="grid grid-cols-3 gap-2 pb-2">
                {allNavItems.map(({ href, label, icon: Icon }) => {
                  const isActive = pathname === href;
                  return (
                    <SheetClose key={href} nativeButton={false} render={<Link href={href} />}>
                      <div
                        className={cn(
                          "flex flex-col items-center gap-2 p-3 rounded-xl border transition-all duration-150",
                          isActive
                            ? "bg-indigo-50 border-indigo-200 text-indigo-700"
                            : "border-border text-muted-foreground hover:bg-muted hover:text-foreground"
                        )}
                      >
                        <div
                          className={cn(
                            "size-9 rounded-xl flex items-center justify-center",
                            isActive ? "bg-indigo-100" : "bg-muted"
                          )}
                        >
                          <Icon className="size-4" />
                        </div>
                        <span className="text-[11px] font-medium text-center leading-tight">
                          {label}
                        </span>
                      </div>
                    </SheetClose>
                  );
                })}
              </div>
            </ScrollArea>
          </SheetContent>
        </Sheet>
      </div>
    </nav>
  );
}
