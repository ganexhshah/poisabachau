"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Bell, Mail, Smartphone, AlertCircle, Percent } from "lucide-react";

export function NotificationsTab() {
  const [weeklyReport, setWeeklyReport] = useState(true);
  const [lowBalanceAlert, setLowBalanceAlert] = useState(true);
  const [largeExpenseAlert, setLargeExpenseAlert] = useState(true);
  const [pushReminders, setPushReminders] = useState(false);
  const [pushGoalReminders, setPushGoalReminders] = useState(true);

  return (
    <Card className="shadow-sm">
      <CardContent className="p-5 md:p-6 space-y-6">
        <div>
          <h2 className="text-base font-bold text-foreground">Notifications</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Configure how and when you receive financial alerts and updates.
          </p>
        </div>

        {/* 1. Email Notifications */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold text-indigo-600 flex items-center gap-1.5">
            <Mail className="size-4" />
            Email Notifications
          </h3>
          
          <div className="space-y-3.5 pl-5 border-l border-slate-100">
            {/* Weekly Report */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-foreground leading-tight">Weekly Digest & Reports</p>
                <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight">Get a weekly summary of your income, expenses, and savings</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={weeklyReport}
                  onChange={(e) => setWeeklyReport(e.target.checked)}
                />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>

            {/* Low Balance Alert */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-foreground leading-tight">Low Balance Alert</p>
                <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight">Notify when cash or bank account balances fall below standard limits</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={lowBalanceAlert}
                  onChange={(e) => setLowBalanceAlert(e.target.checked)}
                />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>

            {/* Large Expense Alert */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-foreground leading-tight">Large Single Expense Alert</p>
                <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight">Notify when a single transaction amount exceeds normal limits</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={largeExpenseAlert}
                  onChange={(e) => setLargeExpenseAlert(e.target.checked)}
                />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>
          </div>
        </div>

        {/* 2. Push Notifications */}
        <div className="space-y-3 pt-3 border-t border-slate-100">
          <h3 className="text-xs font-bold text-indigo-600 flex items-center gap-1.5">
            <Smartphone className="size-4" />
            Push Notifications
          </h3>

          <div className="space-y-3.5 pl-5 border-l border-slate-100">
            {/* Daily Reminders */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-foreground leading-tight">Daily Entry Reminders</p>
                <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight">Receive a gentle reminder at the end of the day to log transactions</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={pushReminders}
                  onChange={(e) => setPushReminders(e.target.checked)}
                />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>

            {/* Goal progress updates */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-foreground leading-tight">Goal Milestones Achieved</p>
                <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight">Get congratulated when savings reach 50%, 80%, or 100% of targets</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={pushGoalReminders}
                  onChange={(e) => setPushGoalReminders(e.target.checked)}
                />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>
          </div>
        </div>

        {/* 3. Threshold Limits Configuration */}
        <div className="space-y-4 pt-3 border-t border-slate-100">
          <h3 className="text-xs font-bold text-indigo-600 flex items-center gap-1.5">
            <AlertCircle className="size-4" />
            Alert Threshold Limits
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pl-5 border-l border-slate-100">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-muted-foreground">Min Balance Alert Value (₹)</label>
              <Input type="text" defaultValue="₹2,000" className="h-9 text-xs" />
            </div>
            
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-muted-foreground">Max Single Expense Alert Value (₹)</label>
              <Input type="text" defaultValue="₹5,000" className="h-9 text-xs" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
