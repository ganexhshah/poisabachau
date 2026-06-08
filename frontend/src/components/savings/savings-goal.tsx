import { Progress } from "@/components/ui/progress";
import { Clock, Target } from "lucide-react";

interface SavingsGoalProps {
  current: number;
  goal: number;
  daysLeft: number;
}

export function SavingsGoal({ current, goal, daysLeft }: SavingsGoalProps) {
  const percent = Math.min(Math.round((current / goal) * 100), 100);
  const remaining = goal - current;

  return (
    <div className="bg-white rounded-xl border border-border shadow-sm p-5">
      <div className="flex items-center gap-2 mb-3">
        <div className="size-7 rounded-lg bg-green-100 flex items-center justify-center">
          <Target className="size-4 text-green-600" />
        </div>
        <h3 className="text-sm font-semibold">Monthly Savings Goal</h3>
      </div>

      <p className="text-2xl font-bold tracking-tight mb-0.5">
        ₹{current.toLocaleString()}{" "}
        <span className="text-base font-medium text-muted-foreground">
          / ₹{goal.toLocaleString()}
        </span>
      </p>

      <div className="flex items-center justify-between mb-2 mt-3">
        <span className="text-xs text-muted-foreground">Progress</span>
        <span className="text-xs font-bold text-green-600">{percent}%</span>
      </div>
      <Progress value={percent} className="h-2.5 rounded-full [&>div]:bg-green-500" />

      <div className="flex items-center justify-between mt-3">
        <p className="text-xs text-muted-foreground">
          You are{" "}
          <span className="font-semibold text-foreground">
            ₹{remaining.toLocaleString()}
          </span>{" "}
          away from your goal
        </p>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Clock className="size-3" />
          {daysLeft} Days Left
        </div>
      </div>
    </div>
  );
}
