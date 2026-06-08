import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

interface CategoryBreakdownItem {
  category: string;
  type: string;
  total: number;
  color: string;
}

interface TopExpensesProps {
  data: CategoryBreakdownItem[];
}

export function TopExpenses({ data }: TopExpensesProps) {
  const expenses = data.filter((item) => item.type === "expense");
  const totalExpense = expenses.reduce((sum, item) => sum + item.total, 0);

  const topFive = [...expenses]
    .sort((a, b) => b.total - a.total)
    .slice(0, 5)
    .map((item) => {
      const pct = totalExpense > 0 ? (item.total / totalExpense) * 100 : 0;
      return {
        category: item.category,
        amount: item.total,
        percentage: parseFloat(pct.toFixed(1)),
        color: item.color || "#EF4444",
      };
    });

  return (
    <Card className="shadow-sm h-full flex flex-col justify-between">
      <div>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">Top Expenses</CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-3">
          {topFive.length === 0 ? (
            <p className="text-center text-xs text-muted-foreground py-12">No expenses found.</p>
          ) : (
            topFive.map((item) => (
              <div key={item.category} className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-foreground truncate max-w-[150px]">{item.category}</span>
                  <span className="text-muted-foreground font-medium shrink-0">
                    ₹{item.amount.toLocaleString("en-IN")}{" "}
                    <span className="text-[10px]">({item.percentage}%)</span>
                  </span>
                </div>
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${item.percentage}%`, backgroundColor: item.color }}
                  />
                </div>
              </div>
            ))
          )}
        </CardContent>
      </div>
      <div className="px-5 pb-4">
        <Link
          href="/dashboard"
          className="text-xs text-indigo-600 font-semibold flex items-center gap-1 hover:underline w-fit"
        >
          View Full Expense Report
          <ArrowRight className="size-3.5" />
        </Link>
      </div>
    </Card>
  );
}
