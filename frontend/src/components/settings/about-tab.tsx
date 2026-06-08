"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, HardDrive, Wifi, Activity, Terminal } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export function AboutTab() {
  return (
    <div className="space-y-4">
      {/* 1. Software Information */}
      <Card className="shadow-sm">
        <CardContent className="p-5 md:p-6 space-y-4 flex items-start gap-4">
          <div className="size-16 rounded-2xl bg-indigo-600 flex items-center justify-center shadow shrink-0">
            <span className="text-white font-extrabold text-2xl">PT</span>
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-bold text-foreground">PaisaTrack Finance Dashboard</h2>
            <p className="text-xs text-muted-foreground">Version 2.3.0 (Production Release)</p>
            <p className="text-xs text-muted-foreground leading-relaxed pt-1 max-w-xl">
              PaisaTrack is a premium personal finance manager designed to trace transaction streams, monitor saving goals, flag upcoming utility bills, and outline categorical reports.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* 2. System Diagnostics */}
      <Card className="shadow-sm">
        <CardContent className="p-5 md:p-6 space-y-5">
          <div>
            <h3 className="text-sm font-bold text-foreground">System Diagnostics</h3>
            <p className="text-[10px] text-muted-foreground mt-0.5">Real-time indicators of local cache storage and database connectivity.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2 border-t border-slate-100">
            {/* Storage bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground font-medium flex items-center gap-1.5">
                  <HardDrive className="size-3.5" />
                  Local Caching Limit
                </span>
                <span className="font-bold text-foreground">1.48 GB / 5 GB (29%)</span>
              </div>
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <div className="bg-indigo-600 h-full rounded-full" style={{ width: "29%" }} />
              </div>
            </div>

            {/* Server sync */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="flex flex-col gap-1">
                <span className="text-muted-foreground font-medium flex items-center gap-1.5">
                  <Wifi className="size-3.5" />
                  Database Sync
                </span>
                <span className="font-bold text-green-600 flex items-center gap-1 mt-0.5">
                  <span className="size-1.5 rounded-full bg-green-500" />
                  Connected
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-muted-foreground font-medium flex items-center gap-1.5">
                  <Activity className="size-3.5" />
                  API Latency
                </span>
                <span className="font-bold text-foreground mt-0.5">12 ms</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 3. Version Release Logs */}
      <Card className="shadow-sm">
        <CardContent className="p-5 md:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Terminal className="size-4 text-indigo-600" />
            <h3 className="text-sm font-bold text-foreground">Version Logs</h3>
          </div>

          <div className="space-y-4 pl-4 border-l-2 border-indigo-100">
            {/* v2.3.0 */}
            <div className="space-y-1 relative">
              <div className="absolute -left-[21px] top-1.5 size-2 rounded-full bg-indigo-600 border border-white" />
              <div className="flex items-center gap-2">
                <p className="text-xs font-bold text-foreground">Version 2.3.0</p>
                <Badge className="text-[8px] font-bold px-1.5 py-0 bg-indigo-50 text-indigo-700 shadow-none border-0 hover:bg-indigo-50">Current</Badge>
                <span className="text-[10px] text-muted-foreground">May 2024</span>
              </div>
              <p className="text-[10px] text-muted-foreground leading-relaxed pl-1">
                • Integrated the visual Reports dashboard module featuring dual Recharts bar charts, expense breakdown donut charts, and monthly savings area trend lines.<br />
                • Implemented the interactive Categories screen with custom icons support, split grids layout, and category filters.<br />
                • Added detailed settings configuration sub-tabs views.
              </p>
            </div>

            {/* v2.2.0 */}
            <div className="space-y-1 relative">
              <div className="absolute -left-[21px] top-1.5 size-2 rounded-full bg-indigo-200 border border-white" />
              <div className="flex items-center gap-2">
                <p className="text-xs font-bold text-foreground">Version 2.2.0</p>
                <span className="text-[10px] text-muted-foreground">April 2024</span>
              </div>
              <p className="text-[10px] text-muted-foreground leading-relaxed pl-1">
                • Added Credit (Given/Take) tab panels and visual timelines trackers.<br />
                • Implemented Calendar event reminder scheduling grids.<br />
                • Integrated payment method API connections.
              </p>
            </div>

            {/* v2.1.0 */}
            <div className="space-y-1 relative">
              <div className="absolute -left-[21px] top-1.5 size-2 rounded-full bg-indigo-200 border border-white" />
              <div className="flex items-center gap-2">
                <p className="text-xs font-bold text-foreground">Version 2.1.0</p>
                <span className="text-[10px] text-muted-foreground">March 2024</span>
              </div>
              <p className="text-[10px] text-muted-foreground leading-relaxed pl-1">
                • Initial release of PaisaTrack dashboard structure layout.<br />
                • Added local caching databases support using SQLite layers.<br />
                • Implemented basic Income and Expense transaction tables.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
