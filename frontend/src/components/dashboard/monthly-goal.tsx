interface CircularProgressProps {
  percent: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
}

export function CircularProgress({
  percent,
  size = 64,
  strokeWidth = 7,
  color = "#4F46E5",
  trackColor = "#E5E7EB",
}: CircularProgressProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (Math.min(percent, 100) / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        style={{ transform: "rotate(-90deg)" }}
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: "stroke-dashoffset 0.5s ease" }}
        />
      </svg>
      <span
        className="absolute text-xs font-bold"
        style={{ color }}
      >
        {percent}%
      </span>
    </div>
  );
}

export function MonthlyGoal() {
  return (
    <div className="px-4 py-3 border-t border-border">
      <p className="text-xs font-semibold text-indigo-600 mb-0.5">Monthly Goal</p>
      <p className="text-[11px] text-muted-foreground mb-3">
        Save ₹10,000 this month
      </p>
      <div className="flex items-center gap-3">
        <CircularProgress percent={60} />
        <div className="flex-1">
          <div className="flex justify-between text-[11px] text-muted-foreground mb-1">
            <span>Saved</span>
            <span>Remaining</span>
          </div>
          <div className="flex justify-between text-xs font-semibold">
            <span className="text-green-500">₹6,000</span>
            <span className="text-orange-500">₹4,000</span>
          </div>
        </div>
      </div>
    </div>
  );
}
