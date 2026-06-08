"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Goal } from "@/lib/api";
import { renderGoalEmoji } from "./goals-table";

interface UpcomingGoalsProps {
  goals: Goal[];
  onAddGoal?: () => void;
}

export function UpcomingGoals({ goals }: UpcomingGoalsProps) {
  // Filter incomplete goals and sort by target date ascending
  const upcoming = goals
    .filter(g => Number(g.saved_amount) < Number(g.target_amount))
    .sort((a, b) => new Date(a.target_date).getTime() - new Date(b.target_date).getTime())
    .slice(0, 3);

  return (
    <Card className="shadow-sm h-full flex flex-col justify-between">
      <div>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">Upcoming Goals</CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-3.5">
          {upcoming.length > 0 ? (
            upcoming.map((item, index) => {
              const dateStr = item.target_date ? new Date(item.target_date).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric"
              }) : "N/A";
              
              // Simple calculation for time left
              const daysLeft = item.target_date 
                ? Math.ceil((new Date(item.target_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
                : 0;
              
              const timeLeftText = daysLeft > 30 
                ? `${Math.ceil(daysLeft / 30)} months left` 
                : daysLeft > 0 
                  ? `${daysLeft} days left` 
                  : "Overdue";

              const timeLeftColor = daysLeft <= 30 && daysLeft > 0
                ? "text-red-500"
                : daysLeft <= 90
                  ? "text-orange-500"
                  : "text-muted-foreground";

              return (
                <div key={item.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-muted-foreground w-3 text-center">
                      {index + 1}
                    </span>
                    <div className="size-8 rounded-full bg-slate-100 flex items-center justify-center shrink-0 text-base">
                      {renderGoalEmoji(item.icon)}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-foreground leading-tight">{item.name}</p>
                      <p className="text-[10px] text-muted-foreground leading-tight mt-0.5">
                        Target Date: {dateStr}
                      </p>
                    </div>
                  </div>
                  <span className={cn("text-xs font-bold shrink-0", timeLeftColor)}>
                    {timeLeftText}
                  </span>
                </div>
              );
            })
          ) : (
            <div className="text-xs text-muted-foreground py-4">No upcoming incomplete goals.</div>
          )}
        </CardContent>
      </div>
      <div className="px-5 pb-4">
        <Link
          href="/dashboard"
          className="text-xs text-indigo-600 font-semibold flex items-center gap-1 hover:underline w-fit"
        >
          View All Goals
          <ArrowRight className="size-3.5" />
        </Link>
      </div>
    </Card>
  );
}
