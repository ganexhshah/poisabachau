import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown } from "lucide-react";

export interface StatCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  iconBgClass: string;
  iconColorClass: string;
  yesterday?: string;
  changePercent?: number;
  changePositive?: boolean;
  subtitle?: string;
  className?: string;
}

export function StatCard({
  title,
  value,
  icon,
  iconBgClass,
  iconColorClass,
  yesterday,
  changePercent,
  changePositive,
  subtitle,
  className,
}: StatCardProps) {
  return (
    <Card className={cn("shadow-sm", className)}>
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div
            className={cn(
              "size-10 rounded-full flex items-center justify-center shrink-0",
              iconBgClass
            )}
          >
            <span className={cn("size-5", iconColorClass)}>{icon}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-muted-foreground leading-tight">{title}</p>
            <p className="text-[1.35rem] font-bold mt-0.5 leading-tight tracking-tight">
              {value}
            </p>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between gap-2">
          <p className="text-xs text-muted-foreground truncate">
            {yesterday ? `Yesterday: ${yesterday}` : subtitle}
          </p>
          {changePercent !== undefined && (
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
              {changePercent}%
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function StatCardSkeleton() {
  return (
    <Card className="shadow-sm animate-pulse">
      <CardContent className="p-4">
        <div className="flex items-start gap-3">
          <div className="size-10 rounded-full bg-slate-200 shrink-0" />
          <div className="flex-1 min-w-0 space-y-2 py-1">
            <div className="h-3 bg-slate-200 rounded w-2/3" />
            <div className="h-5 bg-slate-200 rounded w-1/2" />
          </div>
        </div>
        <div className="mt-3 py-0.5">
          <div className="h-3 bg-slate-200 rounded w-3/4" />
        </div>
      </CardContent>
    </Card>
  );
}

