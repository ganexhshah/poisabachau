"use client";

import { cn } from "@/lib/utils";

interface CreditMiniStatProps {
  label: string;
  value: string;
  sub: string;
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
  valueColor?: string;
}

export function CreditMiniStat({ label, value, sub, icon, iconBg, iconColor, valueColor = "text-foreground" }: CreditMiniStatProps) {
  return (
    <div className="flex-1 min-w-0 bg-white rounded-xl border border-border shadow-sm p-4">
      <div className="flex items-center gap-3">
        <div className={cn("size-10 rounded-full flex items-center justify-center shrink-0", iconBg, iconColor)}>
          {icon}
        </div>
        <div className="min-w-0">
          <p className="text-[11px] text-muted-foreground leading-tight">{label}</p>
          <p className={cn("text-lg font-bold leading-tight tracking-tight", valueColor)}>{value}</p>
          <p className="text-[11px] text-muted-foreground">{sub}</p>
        </div>
      </div>
    </div>
  );
}
