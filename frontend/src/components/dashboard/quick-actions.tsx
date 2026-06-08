"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  TrendingUp,
  TrendingDown,
  PiggyBank,
  HandCoins,
  Paperclip,
  BarChart3,
} from "lucide-react";
import { AddTransactionSheet, TransactionType } from "@/components/dashboard/add-transaction-sheet";

interface QuickAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  bgClass: string;
}

const quickActions: QuickAction[] = [
  {
    id: "add-income",
    label: "Add Income",
    icon: <TrendingUp className="size-5 text-green-600" />,
    bgClass: "bg-green-100 hover:bg-green-200",
  },
  {
    id: "add-expense",
    label: "Add Expense",
    icon: <TrendingDown className="size-5 text-red-500" />,
    bgClass: "bg-red-100 hover:bg-red-200",
  },
  {
    id: "add-saving",
    label: "Add Saving",
    icon: <PiggyBank className="size-5 text-blue-600" />,
    bgClass: "bg-blue-100 hover:bg-blue-200",
  },
  {
    id: "add-credit",
    label: "Add Credit",
    icon: <HandCoins className="size-5 text-teal-600" />,
    bgClass: "bg-teal-100 hover:bg-teal-200",
  },
  {
    id: "attach-bill",
    label: "Attach Bill",
    icon: <Paperclip className="size-5 text-orange-500" />,
    bgClass: "bg-orange-100 hover:bg-orange-200",
  },
  {
    id: "view-reports",
    label: "View Reports",
    icon: <BarChart3 className="size-5 text-purple-600" />,
    bgClass: "bg-purple-100 hover:bg-purple-200",
  },
];

export function QuickActions() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [defaultType, setDefaultType] = useState<TransactionType>("Expense");

  const handleAction = (id: string) => {
    if (id === "add-income") {
      setDefaultType("Income");
      setIsOpen(true);
    } else if (id === "add-expense") {
      setDefaultType("Expense");
      setIsOpen(true);
    } else if (id === "add-saving") {
      setDefaultType("Savings");
      setIsOpen(true);
    } else if (id === "add-credit") {
      setDefaultType("Credit Given");
      setIsOpen(true);
    } else if (id === "attach-bill") {
      router.push("/dashboard/bills");
    } else if (id === "view-reports") {
      router.push("/dashboard/reports");
    }
  };

  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="grid grid-cols-3 gap-2">
          {quickActions.map((action) => (
            <button
              key={action.id}
              onClick={() => handleAction(action.id)}
              id={`quick-action-${action.id}`}
              className="flex flex-col items-center gap-1.5 py-2.5 rounded-xl transition-all duration-150 group cursor-pointer outline-none border-0 bg-transparent"
            >
              <div
                className={cn(
                  "size-10 rounded-xl flex items-center justify-center transition-colors",
                  action.bgClass
                )}
              >
                {action.icon}
              </div>
              <span className="text-[10px] text-muted-foreground font-medium text-center leading-tight group-hover:text-foreground transition-colors">
                {action.label}
              </span>
            </button>
          ))}
        </div>
      </CardContent>

      {/* Dynamic Add Transaction Sheet */}
      <AddTransactionSheet
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        defaultType={defaultType}
      />
    </Card>
  );
}

