import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface SummaryRowProps {
  label: string;
  value: string;
  valueClass?: string;
}

function SummaryRow({ label, value, valueClass }: SummaryRowProps) {
  return (
    <div className="flex items-center justify-between py-2 text-xs md:text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className={valueClass || "font-semibold text-foreground"}>{value}</span>
    </div>
  );
}

interface HighestItem {
  label: string;
  amount: number;
}

interface ReportsSummaryProps {
  incomeTotal: number;
  expenseTotal: number;
  netSavings: number;
  savingsRate: number;
  transactionCount: number;
  highestExpense: HighestItem | null;
  highestIncome: HighestItem | null;
  periodLabel: string;
}

export function ReportsSummary({
  incomeTotal,
  expenseTotal,
  netSavings,
  savingsRate,
  transactionCount,
  highestExpense,
  highestIncome,
  periodLabel,
}: ReportsSummaryProps) {
  return (
    <Card className="shadow-sm h-full flex flex-col justify-between">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold text-foreground">
          Summary <span className="text-xs text-muted-foreground font-normal">({periodLabel})</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col justify-between pt-0 pb-4">
        <div className="space-y-1">
          <SummaryRow
            label="Total Income"
            value={`₹${incomeTotal.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            valueClass="font-bold text-green-600 text-sm md:text-base"
          />
          <SummaryRow
            label="Total Expenses"
            value={`₹${expenseTotal.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            valueClass="font-bold text-red-500 text-sm md:text-base"
          />
          <SummaryRow
            label="Net Savings"
            value={`₹${netSavings.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            valueClass="font-bold text-blue-600 text-sm md:text-base"
          />
          <SummaryRow
            label="Savings Rate"
            value={`${savingsRate.toFixed(2)}%`}
            valueClass="font-bold text-indigo-600 text-sm"
          />
          
          <Separator className="my-2" />
          
          <SummaryRow
            label="Transactions"
            value={String(transactionCount)}
          />
          <SummaryRow
            label="Highest Expense"
            value={highestExpense ? `${highestExpense.label} (₹${highestExpense.amount.toLocaleString("en-IN")})` : "—"}
            valueClass="font-semibold text-red-500"
          />
          <SummaryRow
            label="Highest Income"
            value={highestIncome ? `${highestIncome.label} (₹${highestIncome.amount.toLocaleString("en-IN")})` : "—"}
            valueClass="font-semibold text-green-600"
          />
        </div>
      </CardContent>
    </Card>
  );
}
