"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Download, Database, RotateCcw, Trash2, Cloud, FileText, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface Backup {
  id: number;
  date: string;
  size: string;
  type: "Auto" | "Manual";
  status: "Successful" | "Failed";
}

const backups: Backup[] = [
  { id: 1, date: "May 23, 2024 11:30 PM", size: "4.2 MB", type: "Auto", status: "Successful" },
  { id: 2, date: "May 16, 2024 11:30 PM", size: "4.1 MB", type: "Auto", status: "Successful" },
  { id: 3, date: "May 10, 2024 02:45 PM", size: "3.8 MB", type: "Manual", status: "Successful" },
];

export function DataBackupTab() {
  const [backupAttachments, setBackupAttachments] = useState(true);
  const [cloudSync, setCloudSync] = useState(false);

  return (
    <div className="space-y-4">
      {/* 1. Export Data */}
      <Card className="shadow-sm">
        <CardContent className="p-5 md:p-6 space-y-4">
          <div>
            <h2 className="text-base font-bold text-foreground">Export Data</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Download your PaisaTrack transactions history and reports to local files.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button variant="outline" size="sm" className="h-9 gap-1.5 text-xs font-semibold hover:bg-slate-50 cursor-pointer">
              <Download className="size-3.5" />
              Export Transactions (CSV)
            </Button>
            <Button variant="outline" size="sm" className="h-9 gap-1.5 text-xs font-semibold hover:bg-slate-50 cursor-pointer">
              <Download className="size-3.5" />
              Export Backup (JSON)
            </Button>
            <Button variant="outline" size="sm" className="h-9 gap-1.5 text-xs font-semibold hover:bg-slate-50 cursor-pointer">
              <FileText className="size-3.5" />
              Download Audit Report (PDF)
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* 2. Auto Backup Setup */}
      <Card className="shadow-sm">
        <CardContent className="p-5 md:p-6 space-y-6">
          <div>
            <h2 className="text-base font-bold text-foreground flex items-center gap-1.5">
              <Database className="size-5 text-indigo-600" />
              Backup Configuration
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Schedule automated backups to cloud storage or local disk.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-muted-foreground">Backup Frequency</label>
              <Select defaultValue="weekly">
                <SelectTrigger className="h-9 text-xs font-medium border border-input">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily" className="text-xs">Daily Backups</SelectItem>
                  <SelectItem value="weekly" className="text-xs">Weekly Backups</SelectItem>
                  <SelectItem value="monthly" className="text-xs">Monthly Backups</SelectItem>
                  <SelectItem value="disabled" className="text-xs">Disabled (Manual Only)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-muted-foreground">Target Cloud Directory</label>
              <Select defaultValue="gdrive">
                <SelectTrigger className="h-9 text-xs font-medium border border-input">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gdrive" className="text-xs">Google Drive (Aman Kumar)</SelectItem>
                  <SelectItem value="dropbox" className="text-xs">Dropbox Vault</SelectItem>
                  <SelectItem value="local" className="text-xs">Local Device Folder</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-slate-100">
            {/* Backup Attachments */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-foreground leading-tight">Back Up Attached Receipt Documents</p>
                <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight">Include PDF, JPG, and PNG receipts inside backup archives</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={backupAttachments}
                  onChange={(e) => setBackupAttachments(e.target.checked)}
                />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>

            {/* Cloud Sync */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-foreground leading-tight">Immediate Cloud Sync</p>
                <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight">Instantly upload manual backups to your Google Drive directory</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={cloudSync}
                  onChange={(e) => setCloudSync(e.target.checked)}
                />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 3. Backup History */}
      <Card className="shadow-sm">
        <CardContent className="p-5 md:p-6 space-y-4">
          <div className="flex items-center justify-between pb-1">
            <div>
              <h2 className="text-base font-bold text-foreground">Backup Archive Logs</h2>
              <p className="text-xs text-muted-foreground mt-0.5">Restore data points or download archives.</p>
            </div>
            <Button size="sm" className="h-8 text-xs bg-indigo-600 hover:bg-indigo-700 text-white font-semibold cursor-pointer">
              Trigger Manual Backup
            </Button>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/70">
                  <TableHead className="text-[10px] font-bold">Backup Timestamp</TableHead>
                  <TableHead className="text-[10px] font-bold">Size</TableHead>
                  <TableHead className="text-[10px] font-bold">Type</TableHead>
                  <TableHead className="text-[10px] font-bold">Status</TableHead>
                  <TableHead className="text-[10px] font-bold text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {backups.map((bak) => (
                  <TableRow key={bak.id}>
                    <TableCell className="text-xs font-semibold text-foreground flex items-center gap-2">
                      <Database className="size-3.5 text-muted-foreground" />
                      <span>{bak.date}</span>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground font-medium">{bak.size}</TableCell>
                    <TableCell>
                      <Badge className={cn(
                        "text-[9px] font-bold px-1.5 py-0 shadow-none border-0",
                        bak.type === "Auto" ? "bg-blue-50 text-blue-600" : "bg-indigo-50 text-indigo-600"
                      )}>
                        {bak.type}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs font-semibold text-green-600 flex items-center gap-1">
                        <CheckCircle className="size-3" />
                        {bak.status}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" className="size-7 text-muted-foreground hover:text-indigo-600 hover:bg-indigo-50" title="Restore this point">
                          <RotateCcw className="size-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="size-7 text-muted-foreground hover:text-indigo-600 hover:bg-indigo-50" title="Download backup">
                          <Download className="size-3.5" />
                        </Button>
                        <Button variant="ghost" size="icon" className="size-7 text-muted-foreground hover:text-red-500 hover:bg-red-50" title="Delete backup">
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
