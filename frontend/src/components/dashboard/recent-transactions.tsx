import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ArrowUpRight, ArrowDownRight, PiggyBank, ArrowLeftRight, HandCoins } from "lucide-react";

type TransactionType = "income" | "expense" | "saving" | "transfer" | "credit_given" | "credit_taken";

export interface Transaction {
  id: string;
  title: string;
  type: TransactionType;
  time: string;
  amount: number;
}

const transactions: Transaction[] = [
  { id: "1", title: "Freelance Work", type: "income", time: "10:30 AM", amount: 1500 },
  { id: "2", title: "Lunch", type: "expense", time: "01:15 PM", amount: 250 },
  { id: "3", title: "Savings Deposit", type: "saving", time: "11:20 AM", amount: 500 },
  { id: "4", title: "Bus Fare", type: "expense", time: "09:20 AM", amount: 50 },
  { id: "5", title: "Online Work", type: "income", time: "Yesterday", amount: 150 },
];

const typeConfig: Record<TransactionType, { bg: string; icon: React.ReactNode; label: string; amountClass: string }> = {
  income: {
    bg: "bg-green-100",
    icon: <ArrowUpRight className="size-4 text-green-600" />,
    label: "Income",
    amountClass: "text-green-600",
  },
  expense: {
    bg: "bg-red-100",
    icon: <ArrowDownRight className="size-4 text-red-500" />,
    label: "Expense",
    amountClass: "text-red-500",
  },
  saving: {
    bg: "bg-blue-100",
    icon: <PiggyBank className="size-4 text-blue-500" />,
    label: "Saving",
    amountClass: "text-blue-600",
  },
  transfer: {
    bg: "bg-indigo-100",
    icon: <ArrowLeftRight className="size-4 text-indigo-600" />,
    label: "Transfer",
    amountClass: "text-indigo-600",
  },
  credit_given: {
    bg: "bg-orange-100",
    icon: <HandCoins className="size-4 text-orange-600" />,
    label: "Credit Given",
    amountClass: "text-orange-600",
  },
  credit_taken: {
    bg: "bg-purple-100",
    icon: <HandCoins className="size-4 text-purple-600" />,
    label: "Credit Taken",
    amountClass: "text-purple-600",
  },
};

interface RecentTransactionsProps {
  data?: Transaction[];
}

export function RecentTransactions({ data = transactions }: RecentTransactionsProps) {
  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold">Recent Transactions</CardTitle>
          <button className="text-xs text-indigo-600 font-medium hover:underline">
            View All
          </button>
        </div>
      </CardHeader>
      <CardContent className="pt-0 space-y-1">
        {data.map((tx) => {
          const config = typeConfig[tx.type] || typeConfig.expense;
          const isNegative = tx.type === "expense" || tx.type === "saving" || tx.type === "credit_given";
          return (
            <div
              key={tx.id}
              className="flex items-center gap-3 py-2.5 border-b border-border/60 last:border-0"
            >
              <div
                className={cn(
                  "size-9 rounded-full flex items-center justify-center shrink-0",
                  config.bg
                )}
              >
                {config.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium leading-tight truncate">{tx.title}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  {config.label} • {tx.time}
                </p>
              </div>
              <p className={cn("text-sm font-semibold shrink-0", config.amountClass)}>
                {isNegative ? "-" : "+"}₹{tx.amount.toLocaleString()}
              </p>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

export function RecentTransactionsSkeleton() {
  return (
    <Card className="shadow-sm animate-pulse">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="h-4 bg-slate-200 rounded w-1/2" />
          <div className="h-3 bg-slate-200 rounded w-10" />
        </div>
      </CardHeader>
      <CardContent className="pt-0 space-y-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="flex items-center gap-3 py-1">
            <div className="size-9 rounded-full bg-slate-200 shrink-0" />
            <div className="flex-1 min-w-0 space-y-2 py-0.5">
              <div className="h-3.5 bg-slate-200 rounded w-3/4" />
              <div className="h-2.5 bg-slate-200 rounded w-1/3" />
            </div>
            <div className="h-4 bg-slate-200 rounded w-12" />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

