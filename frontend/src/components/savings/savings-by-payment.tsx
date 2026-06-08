"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

const paymentData = [
  { name: "Bank Account", value: 5000, percent: 49.5, color: "#4F46E5" },
  { name: "eSewa", value: 2500, percent: 24.8, color: "#22C55E" },
  { name: "Cash in Hand", value: 1600, percent: 15.8, color: "#F59E0B" },
  { name: "Khalti", value: 1000, percent: 9.9, color: "#8B5CF6" },
];

const total = paymentData.reduce((s, d) => s + d.value, 0);

export function SavingsByPayment() {
  return (
    <div className="bg-white rounded-xl border border-border shadow-sm p-5">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-base">💰</span>
        <h3 className="text-sm font-semibold">Savings by Payment Method</h3>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-6">
        {/* Donut */}
        <div className="relative shrink-0">
          <ResponsiveContainer width={160} height={160}>
            <PieChart>
              <Pie
                data={paymentData}
                cx="50%"
                cy="50%"
                innerRadius={52}
                outerRadius={76}
                paddingAngle={2}
                dataKey="value"
                strokeWidth={0}
              >
                {paymentData.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                formatter={(v) => [`₹${Number(v).toLocaleString()}`, ""]}
                contentStyle={{ fontSize: 12, borderRadius: 8 }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <p className="text-lg font-bold leading-tight">₹{total.toLocaleString()}</p>
            <p className="text-[10px] text-muted-foreground">Total</p>
          </div>
        </div>

        {/* Legend */}
        <div className="flex-1 w-full space-y-2.5">
          {paymentData.map((item) => (
            <div key={item.name} className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div
                  className="size-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-xs text-muted-foreground">{item.name}</span>
              </div>
              <div className="text-right">
                <span className="text-xs font-semibold">
                  ₹{item.value.toLocaleString()}
                </span>
                <span className="text-[10px] text-muted-foreground ml-1">
                  ({item.percent}%)
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
