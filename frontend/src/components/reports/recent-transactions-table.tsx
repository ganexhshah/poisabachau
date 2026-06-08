import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Smartphone, DollarSign, ArrowRight, CreditCard } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface RecentTransactionsTableProps {
  transactions: any[];
}

const TYPE_STYLES: Record<string, string> = {
  income: "bg-green-50 text-green-600",
  expense: "bg-red-50 text-red-600",
  saving: "bg-blue-50 text-blue-600",
  transfer: "bg-indigo-50 text-indigo-600",
  credit_given: "bg-orange-50 text-orange-600",
  credit_taken: "bg-purple-50 text-purple-600",
};

const ACCOUNT_ICONS: Record<string, React.ReactNode> = {
  "Bank Account": <Building2 className="size-3.5 text-blue-600" />,
  "Cash": <span className="text-[10px] font-bold text-emerald-600">₹</span>,
  eSewa: <Smartphone className="size-3.5 text-green-600" />,
  Khalti: <Smartphone className="size-3.5 text-purple-600" />,
};

const ACCOUNT_BGS: Record<string, string> = {
  "Bank Account": "bg-blue-100",
  "Cash": "bg-emerald-100",
  eSewa: "bg-green-100",
  Khalti: "bg-purple-100",
};

function getAccountDetails(acc: any) {
  if (!acc) return { bg: "bg-slate-100", icon: <DollarSign className="size-3.5" /> };
  const type = acc.type;
  const icon = ACCOUNT_ICONS[type] || <CreditCard className="size-3.5 text-slate-600" />;
  const bg = ACCOUNT_BGS[type] || "bg-slate-100";
  return { bg, icon };
}

const formatType = (type: string) => {
  return type.split("_").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
};

export function RecentTransactionsTable({ transactions }: RecentTransactionsTableProps) {
  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-2 flex flex-row items-center justify-between">
        <CardTitle className="text-base font-semibold">Recent Transactions</CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50/70">
                <TableHead className="text-xs font-semibold">Date</TableHead>
                <TableHead className="text-xs font-semibold">Description</TableHead>
                <TableHead className="text-xs font-semibold">Type</TableHead>
                <TableHead className="text-xs font-semibold">Category</TableHead>
                <TableHead className="text-xs font-semibold">Account</TableHead>
                <TableHead className="text-xs font-semibold text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12 text-sm text-muted-foreground">
                    No transactions found.
                  </TableCell>
                </TableRow>
              ) : (
                transactions.map((tx) => {
                  const isIncome = tx.type === "income" || tx.type === "credit_taken";
                  const accountDetails = getAccountDetails(tx.account);
                  const formattedDate = new Date(tx.date).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric"
                  });

                  return (
                    <TableRow key={tx.id} className="hover:bg-slate-50/60 transition-colors">
                      <TableCell>
                        <p className="text-xs font-medium text-foreground">{formattedDate}</p>
                        {tx.time && (
                          <p className="text-[10px] text-muted-foreground">{tx.time.slice(0, 5)}</p>
                        )}
                      </TableCell>
                      <TableCell className="text-xs font-bold text-foreground">
                        {tx.description || formatType(tx.type)}
                      </TableCell>
                      <TableCell>
                        <Badge className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-md border-0 shadow-none capitalize", TYPE_STYLES[tx.type] || "bg-slate-100 text-slate-600")}>
                          {formatType(tx.type)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {tx.category ? tx.category.name : "Uncategorized"}
                      </TableCell>
                      <TableCell>
                        {tx.account ? (
                          <div className="flex items-center gap-2">
                            <div className={cn("size-6 rounded flex items-center justify-center shrink-0", accountDetails.bg)}>
                              {accountDetails.icon}
                            </div>
                            <span className="text-xs font-medium text-foreground">{tx.account.name}</span>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <span className={cn("text-xs font-bold", isIncome ? "text-green-600" : "text-red-500")}>
                          {isIncome ? "+" : "-"}₹{Number(tx.amount).toLocaleString("en-IN")}
                        </span>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
        <div className="flex justify-end mt-4">
          <Link
            href="/dashboard"
            className="text-xs text-indigo-600 font-semibold flex items-center gap-1 hover:underline"
          >
            View All Transactions
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
