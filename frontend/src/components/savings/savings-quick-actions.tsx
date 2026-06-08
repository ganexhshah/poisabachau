"use client";

import { PiggyBank, Target, ArrowRightLeft, BarChart3 } from "lucide-react";

const actions = [
  { label: "Add Savings", icon: PiggyBank, color: "text-indigo-600", bg: "bg-indigo-50 hover:bg-indigo-100", border: "border-indigo-100" },
  { label: "Set Goal", icon: Target, color: "text-green-600", bg: "bg-green-50 hover:bg-green-100", border: "border-green-100" },
  { label: "Transfer to Savings", icon: ArrowRightLeft, color: "text-blue-600", bg: "bg-blue-50 hover:bg-blue-100", border: "border-blue-100" },
  { label: "View Reports", icon: BarChart3, color: "text-orange-500", bg: "bg-orange-50 hover:bg-orange-100", border: "border-orange-100" },
];

export function SavingsQuickActions() {
  return (
    <div className="bg-white rounded-xl border border-border shadow-sm p-5">
      <h3 className="text-sm font-semibold mb-3">Quick Actions</h3>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {actions.map(({ label, icon: Icon, color, bg, border }) => (
          <button
            key={label}
            className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all duration-150 cursor-pointer ${bg} ${border}`}
          >
            <div className={`size-9 rounded-xl flex items-center justify-center bg-white shadow-sm`}>
              <Icon className={`size-4 ${color}`} />
            </div>
            <span className={`text-xs font-medium text-center leading-tight ${color}`}>{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
