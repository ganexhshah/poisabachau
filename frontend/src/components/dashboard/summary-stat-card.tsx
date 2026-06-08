import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown } from "lucide-react";

export interface SummaryStatCardProps {
  title: string;
  value: string;
  subtitle: string;
  subtitleValue: string;
  changePercent: number;
  changePositive: boolean;
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
}

export function SummaryStatCard({
  title,
  value,
  subtitle,
  subtitleValue,
  changePercent,
  changePositive,
  icon,
  iconBg,
  iconColor,
}: SummaryStatCardProps) {
  return (
    <Card className="shadow-sm flex-1 min-w-0">
      <CardContent className="p-4 md:p-5">
        <div className="flex items-center gap-3">
          <div
            className={cn(
              "size-11 rounded-full flex items-center justify-center shrink-0",
              iconBg
            )}
          >
            <span className={cn("size-5", iconColor)}>{icon}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-muted-foreground">{title}</p>
            <p className="text-xl md:text-2xl font-bold tracking-tight leading-tight">
              {value}
            </p>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground truncate">
            {subtitle}: <span className="font-medium text-foreground">{subtitleValue}</span>
          </p>
          <div
            className={cn(
              "flex items-center gap-0.5 text-xs font-semibold shrink-0",
              changePositive ? "text-green-500" : "text-red-500"
            )}
          >
            {changePositive ? (
              <TrendingUp className="size-3" />
            ) : (
              <TrendingDown className="size-3" />
            )}
            {changePositive ? "+" : ""}{changePercent}%
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function SummaryStatCardSkeleton() {
  return (
    <Card className="shadow-sm flex-1 min-w-0">
      <CardContent className="p-4 md:p-5 animate-pulse">
        <div className="flex items-center gap-3">
          <div className="size-11 rounded-full bg-slate-100 shrink-0" />
          <div className="flex-1 space-y-2 min-w-0">
            <div className="h-3.5 bg-slate-100 rounded w-1/2" />
            <div className="h-6 bg-slate-100 rounded w-3/4" />
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between gap-2">
          <div className="h-3 bg-slate-100 rounded w-1/3" />
          <div className="h-3 bg-slate-100 rounded w-1/4" />
        </div>
      </CardContent>
    </Card>
  );
}
