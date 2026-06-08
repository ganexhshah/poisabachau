"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ShieldCheck, Laptop, Smartphone, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { auth } from "@/lib/api";

interface Session {
  id: number;
  device: string;
  browser: string;
  ip: string;
  date: string;
  location: string;
  status: "Active Now" | "Closed" | "Expired";
}

const sessions: Session[] = [
  { id: 1, device: "Windows Desktop", browser: "Chrome", ip: "192.168.1.15", date: "May 23, 2024 10:30 AM", location: "Kathmandu, Nepal", status: "Active Now" },
  { id: 2, device: "iPhone 15 Pro", browser: "Safari Mobile", ip: "192.168.22.4", date: "May 20, 2024 02:15 PM", location: "Lalitpur, Nepal", status: "Closed" },
  { id: 3, device: "macOS Macbook", browser: "Chrome", ip: "10.4.52.12", date: "May 15, 2024 09:00 AM", location: "Pokhara, Nepal", status: "Closed" },
];

export function SecurityTab() {
  const [tfaEnabled, setTfaEnabled] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !password || !passwordConfirmation) {
      alert("All password fields are required");
      return;
    }
    if (password !== passwordConfirmation) {
      alert("New passwords do not match!");
      return;
    }
    setIsUpdatingPassword(true);
    try {
      await auth.updatePassword({
        current_password: currentPassword,
        password: password,
        password_confirmation: passwordConfirmation,
      });
      alert("Password updated successfully!");
      setCurrentPassword("");
      setPassword("");
      setPasswordConfirmation("");
    } catch (err) {
      console.error("Failed to update password:", err);
      alert(err instanceof Error ? err.message : "Failed to update password");
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* 1. Change Password */}
      <Card className="shadow-sm">
        <CardContent className="p-5 md:p-6 space-y-4">
          <div>
            <h2 className="text-base font-bold text-foreground">Change Password</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Update your password regularly to secure your financial database.
            </p>
          </div>

          <form id="security-form" onSubmit={handlePasswordUpdate} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-muted-foreground">Current Password</label>
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  className="h-9 text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-muted-foreground">New Password</label>
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="h-9 text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-muted-foreground">Confirm New Password</label>
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={passwordConfirmation}
                  onChange={(e) => setPasswordConfirmation(e.target.value)}
                  required
                  className="h-9 text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end items-center gap-3 pt-2">
              {isUpdatingPassword && (
                <span className="text-xs text-indigo-650 font-bold flex items-center gap-1">
                  <Loader2 className="size-3.5 animate-spin" /> Updating password...
                </span>
              )}
              <Button
                type="submit"
                size="sm"
                disabled={isUpdatingPassword}
                className="h-8 text-xs bg-indigo-600 hover:bg-indigo-700 text-white font-semibold cursor-pointer"
              >
                Update Password
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* 2. Two-Factor Authentication */}
      <Card className="shadow-sm">
        <CardContent className="p-5 md:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-foreground flex items-center gap-1.5">
                <ShieldCheck className="size-5 text-indigo-600" />
                Two-Factor Authentication (2FA)
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Add an extra layer of security to your account by requesting a code on your mobile device.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                className="sr-only peer"
                checked={tfaEnabled}
                onChange={(e) => setTfaEnabled(e.target.checked)}
              />
              <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
            </label>
          </div>

          {/* If 2FA is toggled */}
          {tfaEnabled && (
            <div className="p-4 bg-indigo-50/30 border border-indigo-100 rounded-xl space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="flex flex-col md:flex-row gap-5 items-center">
                {/* QR placeholder */}
                <div className="size-28 bg-white border border-indigo-150 rounded-lg flex flex-col items-center justify-center p-2 shrink-0">
                  <div className="grid grid-cols-5 gap-1 size-20 opacity-70">
                    {Array.from({ length: 25 }).map((_, i) => (
                      <div
                        key={i}
                        className={cn(
                          "rounded-[2px]",
                          (i % 2 === 0 && i % 3 === 0) || i === 0 || i === 4 || i === 20 || i === 24
                            ? "bg-indigo-950"
                            : "bg-slate-100"
                        )}
                      />
                    ))}
                  </div>
                  <span className="text-[9px] font-bold text-indigo-700 mt-1">Scan Code</span>
                </div>

                {/* Info & recovery */}
                <div className="space-y-2 flex-1">
                  <p className="text-xs font-bold text-foreground">Scan QR Code using Google Authenticator</p>
                  <p className="text-[10px] text-muted-foreground leading-relaxed">
                    Install an authenticator app, scan this QR code, and input the six-digit verification code to pair your device.
                  </p>
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold text-foreground">Backup Recovery Codes:</p>
                    <div className="grid grid-cols-2 gap-2 text-[10px] font-mono text-indigo-900 bg-white p-2 rounded-lg border border-indigo-100">
                      <div>• 4531-9082</div>
                      <div>• 7821-6543</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 3. Login Activity Log */}
      <Card className="shadow-sm">
        <CardContent className="p-5 md:p-6 space-y-4">
          <div>
            <h2 className="text-base font-bold text-foreground flex items-center gap-1.5">
              <Laptop className="size-5 text-indigo-600" />
              Active Login Sessions
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Review active browser sessions linked to your PaisaTrack user.
            </p>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/70">
                  <TableHead className="text-[10px] font-bold">Device & Browser</TableHead>
                  <TableHead className="text-[10px] font-bold">IP Address</TableHead>
                  <TableHead className="text-[10px] font-bold">Location</TableHead>
                  <TableHead className="text-[10px] font-bold">Logged In</TableHead>
                  <TableHead className="text-[10px] font-bold text-right">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sessions.map((sess) => (
                  <TableRow key={sess.id}>
                    <TableCell className="text-xs font-semibold text-foreground flex items-center gap-2">
                      {sess.device.includes("Windows") || sess.device.includes("macOS") ? (
                        <Laptop className="size-3.5 text-muted-foreground" />
                      ) : (
                        <Smartphone className="size-3.5 text-muted-foreground" />
                      )}
                      <span>{sess.device} <span className="text-[10px] text-muted-foreground font-normal">({sess.browser})</span></span>
                    </TableCell>
                    <TableCell className="text-xs font-mono text-muted-foreground">{sess.ip}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{sess.location}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{sess.date}</TableCell>
                    <TableCell className="text-right">
                      <Badge className={cn(
                        "text-[9px] font-bold px-2 py-0.5 rounded-md border-0 shadow-none",
                        sess.status === "Active Now" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
                      )}>
                        {sess.status}
                      </Badge>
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
