import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { Banknote, Building2, Smartphone, Wallet } from "lucide-react";

export interface Account {
  id: string;
  name: string;
  balance: number;
  icon: React.ReactNode;
  iconBg: string;
}

const accounts: Account[] = [
  {
    id: "1",
    name: "Cash in Hand",
    balance: 5000,
    icon: <Banknote className="size-4 text-green-600" />,
    iconBg: "bg-green-100",
  },
  {
    id: "2",
    name: "Bank Account",
    balance: 15250,
    icon: <Building2 className="size-4 text-blue-600" />,
    iconBg: "bg-blue-100",
  },
  {
    id: "3",
    name: "eSewa",
    balance: 3200,
    icon: <Smartphone className="size-4 text-emerald-600" />,
    iconBg: "bg-emerald-100",
  },
  {
    id: "4",
    name: "Khalti",
    balance: 2000,
    icon: <Wallet className="size-4 text-purple-600" />,
    iconBg: "bg-purple-100",
  },
];

interface AccountsOverviewProps {
  data?: Account[];
}

export function AccountsOverview({ data = accounts }: AccountsOverviewProps) {
  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold">Accounts Overview</CardTitle>
          <button className="text-xs text-indigo-600 font-medium hover:underline">
            View All
          </button>
        </div>
      </CardHeader>
      <CardContent className="pt-0 space-y-1">
        {data.map((account) => (
          <div
            key={account.id}
            className="flex items-center gap-3 py-2 border-b border-border/60 last:border-0"
          >
            <div
              className={cn(
                "size-8 rounded-lg flex items-center justify-center shrink-0",
                account.iconBg
              )}
            >
              {account.icon}
            </div>
            <p className="flex-1 text-sm font-medium truncate">{account.name}</p>
            <p className="text-sm font-semibold text-foreground shrink-0">
              ₹{account.balance.toLocaleString()}
            </p>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export function AccountsOverviewSkeleton() {
  return (
    <Card className="shadow-sm animate-pulse">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="h-4 bg-slate-200 rounded w-1/2" />
          <div className="h-3 bg-slate-200 rounded w-10" />
        </div>
      </CardHeader>
      <CardContent className="pt-0 space-y-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center gap-3 py-2 border-b border-border/60 last:border-0">
            <div className="size-8 rounded-lg bg-slate-200 shrink-0" />
            <div className="h-4 bg-slate-200 rounded flex-1" />
            <div className="h-4 bg-slate-200 rounded w-12" />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

