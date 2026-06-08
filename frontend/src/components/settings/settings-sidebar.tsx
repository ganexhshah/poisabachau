"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Key,
  Shield,
  Monitor,
  Download,
  Database,
  History,
  Crown,
  ChevronRight,
  ShieldCheck,
  CloudLightning,
  HelpCircle,
  FileText,
  Lock,
} from "lucide-react";

export function SettingsSidebar() {
  return (
    <div className="space-y-4">
      {/* 1. Security */}
      <Card className="shadow-sm">
        <CardContent className="p-5 space-y-4">
          <div className="flex items-center justify-between pb-1">
            <div>
              <h3 className="text-sm font-bold text-foreground">Security</h3>
              <p className="text-[10px] text-muted-foreground mt-0.5">Manage your account security settings.</p>
            </div>
            <ShieldCheck className="size-5 text-green-500" />
          </div>

          <div className="space-y-2.5">
            {/* Change Password */}
            <div className="flex items-center justify-between p-2 rounded-lg border border-border hover:bg-slate-50 cursor-pointer transition-colors">
              <div className="flex items-center gap-2.5">
                <div className="size-7 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                  <Key className="size-3.5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-foreground leading-tight">Change Password</p>
                  <p className="text-[9px] text-muted-foreground mt-0.5 leading-tight">Update your account password</p>
                </div>
              </div>
              <ChevronRight className="size-3.5 text-muted-foreground" />
            </div>

            {/* Two-Factor Authentication */}
            <div className="flex items-center justify-between p-2 rounded-lg border border-border hover:bg-slate-50 cursor-pointer transition-colors">
              <div className="flex items-center gap-2.5">
                <div className="size-7 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                  <Shield className="size-3.5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-foreground leading-tight">Two-Factor Authentication</p>
                  <p className="text-[9px] text-muted-foreground mt-0.5 leading-tight">Add an extra layer of security</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-[10px] font-bold text-red-500">Off</span>
                <ChevronRight className="size-3.5 text-muted-foreground" />
              </div>
            </div>

            {/* Login Activity */}
            <div className="flex items-center justify-between p-2 rounded-lg border border-border hover:bg-slate-50 cursor-pointer transition-colors">
              <div className="flex items-center gap-2.5">
                <div className="size-7 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                  <Monitor className="size-3.5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-foreground leading-tight">Login Activity</p>
                  <p className="text-[9px] text-muted-foreground mt-0.5 leading-tight">View recent login activities</p>
                </div>
              </div>
              <ChevronRight className="size-3.5 text-muted-foreground" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 2. Data & Backup */}
      <Card className="shadow-sm">
        <CardContent className="p-5 space-y-4">
          <div className="flex items-center justify-between pb-1">
            <div>
              <h3 className="text-sm font-bold text-foreground">Data & Backup</h3>
              <p className="text-[10px] text-muted-foreground mt-0.5">Manage your data and create backups.</p>
            </div>
            <CloudLightning className="size-5 text-blue-500" />
          </div>

          <div className="space-y-2.5">
            {/* Export Data */}
            <div className="flex items-center justify-between p-2 rounded-lg border border-border hover:bg-slate-50 cursor-pointer transition-colors">
              <div className="flex items-center gap-2.5">
                <div className="size-7 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                  <Download className="size-3.5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-foreground leading-tight">Export Data</p>
                  <p className="text-[9px] text-muted-foreground mt-0.5 leading-tight">Download your data in CSV format</p>
                </div>
              </div>
              <ChevronRight className="size-3.5 text-muted-foreground" />
            </div>

            {/* Backup Now */}
            <div className="flex items-center justify-between p-2 rounded-lg border border-border hover:bg-slate-50 cursor-pointer transition-colors">
              <div className="flex items-center gap-2.5">
                <div className="size-7 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                  <Database className="size-3.5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-foreground leading-tight">Backup Now</p>
                  <p className="text-[9px] text-muted-foreground mt-0.5 leading-tight">Create a backup of your data</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-[9px] text-muted-foreground font-medium">Last backup: 2 May 2024</span>
                <ChevronRight className="size-3.5 text-muted-foreground" />
              </div>
            </div>

            {/* Restore Data */}
            <div className="flex items-center justify-between p-2 rounded-lg border border-border hover:bg-slate-50 cursor-pointer transition-colors">
              <div className="flex items-center gap-2.5">
                <div className="size-7 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                  <History className="size-3.5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-foreground leading-tight">Restore Data</p>
                  <p className="text-[9px] text-muted-foreground mt-0.5 leading-tight">Restore data from a previous backup</p>
                </div>
              </div>
              <ChevronRight className="size-3.5 text-muted-foreground" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 3. Subscription */}
      <Card className="shadow-sm bg-gradient-to-tr from-indigo-50/20 via-white to-purple-50/20">
        <CardContent className="p-5 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-foreground">Subscription</h3>
            <p className="text-[10px] text-muted-foreground mt-0.5">Manage your subscription and billing.</p>
          </div>

          <div className="flex items-center justify-between gap-3 p-3 bg-indigo-50/30 rounded-xl border border-indigo-100/50">
            <div className="flex items-center gap-3">
              <div className="size-9 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0 shadow-sm border border-indigo-200">
                <Crown className="size-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <p className="text-xs font-bold text-foreground">Premium Plan</p>
                  <Badge className="text-[9px] font-bold px-1.5 py-0 bg-green-100 text-green-700 hover:bg-green-100 border-0 shadow-none">Active</Badge>
                </div>
                <p className="text-[9px] text-muted-foreground mt-0.5 leading-tight">Next billing date: 23 Jun 2024</p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="h-8 text-[10px] font-bold text-indigo-600 border-indigo-200 hover:bg-indigo-50 shrink-0 cursor-pointer shadow-sm"
            >
              Manage Plan
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 4. About PaisaTrack */}
      <Card className="shadow-sm">
        <CardContent className="p-5 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-foreground">About PaisaTrack</h3>
            <p className="text-[10px] text-muted-foreground mt-0.5">Version 2.3.0</p>
            <p className="text-[11px] text-muted-foreground mt-2 leading-relaxed">
              PaisaTrack is your personal finance companion.
            </p>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between py-1 text-xs text-indigo-600 font-bold hover:underline cursor-pointer">
              <div className="flex items-center gap-2">
                <HelpCircle className="size-3.5 text-indigo-500" />
                <span>Help & Support</span>
              </div>
              <ChevronRight className="size-3.5 text-indigo-500 shrink-0" />
            </div>

            <div className="flex items-center justify-between py-1 text-xs text-indigo-600 font-bold hover:underline cursor-pointer">
              <div className="flex items-center gap-2">
                <FileText className="size-3.5 text-indigo-500" />
                <span>Terms & Conditions</span>
              </div>
              <ChevronRight className="size-3.5 text-indigo-500 shrink-0" />
            </div>

            <div className="flex items-center justify-between py-1 text-xs text-indigo-600 font-bold hover:underline cursor-pointer">
              <div className="flex items-center gap-2">
                <Lock className="size-3.5 text-indigo-500" />
                <span>Privacy Policy</span>
              </div>
              <ChevronRight className="size-3.5 text-indigo-500 shrink-0" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
