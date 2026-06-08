"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  User as UserIcon,
  Mail,
  Phone,
  Calendar,
  Globe,
  Coins,
  Wallet,
  ArrowRight,
  Settings,
  ShieldAlert,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { reports, DashboardSummary } from "@/lib/api";

export default function ProfilePage() {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState<DashboardSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    reports.dashboard()
      .then((res) => {
        setDashboardData(res);
      })
      .catch((err) => console.error("Failed to load dashboard summary on profile:", err))
      .finally(() => setIsLoading(false));
  }, []);

  const getInitials = (n?: string) => {
    if (!n) return "PT";
    return n
      .split(" ")
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "PT";
  };

  const formatDob = (dobStr?: string) => {
    if (!dobStr) return "Not specified";
    try {
      const d = new Date(dobStr + "T00:00:00");
      return d.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    } catch {
      return dobStr;
    }
  };

  const getCurrencyLabel = (c?: string) => {
    switch (c?.toLowerCase()) {
      case "usd": return "US Dollar ($)";
      case "eur": return "Euro (€)";
      case "npr": return "Nepalese Rupee (Rs.)";
      default: return "Indian Rupee (₹)";
    }
  };

  const getTimezoneLabel = (t?: string) => {
    switch (t?.toLowerCase()) {
      case "gmt": return "(GMT+00:00) Greenwich Mean Time";
      case "est": return "(GMT-05:00) Eastern Standard Time";
      default: return "(GMT+05:30) India Standard Time";
    }
  };

  if (isLoading || !user) {
    return (
      <div className="flex flex-col items-center justify-center py-40 gap-3 text-muted-foreground animate-pulse">
        <Loader2 className="size-8 animate-spin text-indigo-600" />
        <p className="text-xs font-semibold">Loading profile...</p>
      </div>
    );
  }

  const currencySymbol = user.currency === "usd" ? "$" : user.currency === "eur" ? "€" : user.currency === "npr" ? "Rs. " : "₹";

  return (
    <>
      <PageHeader
        title="Profile"
        breadcrumb={[{ label: "Dashboard", href: "/dashboard" }]}
        ctaLabel="Edit Profile"
        ctaColorClass="bg-indigo-600"
        ctaHoverClass="hover:bg-indigo-700"
      />

      <div className="space-y-4 min-w-0 p-3 md:p-5 animate-in fade-in duration-300">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          
          {/* Left Column: User Summary Card */}
          <div className="lg:col-span-1 space-y-4">
            <Card className="shadow-sm overflow-hidden border-border bg-white rounded-2xl">
              {/* Cover Banner */}
              <div className="h-28 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 relative" />
              
              <CardContent className="pt-0 px-5 pb-6 text-center relative -mt-10">
                <div className="flex justify-center">
                  <Avatar className="size-20 border-4 border-white shadow-md rounded-full bg-slate-100">
                    {user.avatar && <AvatarImage src={user.avatar} className="object-cover" />}
                    <AvatarFallback className="bg-indigo-100 text-indigo-700 text-xl font-bold">
                      {getInitials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                </div>
                
                <h3 className="text-base font-bold text-foreground mt-3">{user.name}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">{user.email}</p>

                <div className="border-t border-dashed border-slate-100 my-4" />

                {/* Micro Stats Grid */}
                <div className="grid grid-cols-2 gap-3 text-left">
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100/60">
                    <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Total Balance</p>
                    <p className="text-sm font-black text-indigo-600 mt-0.5">
                      {currencySymbol}{dashboardData ? dashboardData.total_balance.toLocaleString("en-IN") : "0"}
                    </p>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100/60">
                    <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">Active Accounts</p>
                    <p className="text-sm font-black text-purple-600 mt-0.5">
                      {dashboardData ? dashboardData.accounts.length : "0"}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-1">
                  <Link href="/dashboard/settings" className="w-full">
                    <Button variant="outline" size="sm" className="w-full text-xs h-9 cursor-pointer">
                      <Settings className="size-3.5 mr-1.5" />
                      Account Settings
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* Quick Summary Account Balances */}
            <Card className="shadow-sm bg-white rounded-2xl border-border">
              <CardHeader className="pb-2">
                <CardTitle className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Accounts Balance</CardTitle>
              </CardHeader>
              <CardContent className="pt-0 space-y-2.5">
                {dashboardData && dashboardData.accounts.length > 0 ? (
                  dashboardData.accounts.map((acc) => (
                    <div key={acc.id} className="flex items-center justify-between text-xs py-1 border-b border-dashed border-slate-100 last:border-b-0">
                      <div className="flex items-center gap-2">
                        <Wallet className="size-3.5 text-indigo-500" />
                        <span className="font-semibold text-foreground">{acc.name}</span>
                      </div>
                      <span className="font-bold text-slate-700">
                        {currencySymbol}{Number(acc.balance).toLocaleString("en-IN")}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-muted-foreground">No accounts configured</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Profile Detailed Fields */}
          <div className="lg:col-span-2 space-y-4">
            <Card className="shadow-sm bg-white rounded-2xl border-border">
              <CardHeader className="pb-3 border-b border-border/80">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-base font-bold text-foreground">Personal Profile</CardTitle>
                    <p className="text-xs text-muted-foreground mt-0.5">Full credentials and regional setup metrics.</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-5 md:p-6 space-y-6">
                
                {/* Details Section */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                  {[
                    { label: "Full Name", value: user.name, icon: <UserIcon className="size-4 text-indigo-500" /> },
                    { label: "Email Address", value: user.email, icon: <Mail className="size-4 text-indigo-500" /> },
                    { label: "Phone Number", value: user.phone || "Not specified", icon: <Phone className="size-4 text-indigo-500" /> },
                    { label: "Date of Birth", value: formatDob(user.dob), icon: <Calendar className="size-4 text-indigo-500" /> },
                    { label: "Preferred Currency", value: getCurrencyLabel(user.currency), icon: <Coins className="size-4 text-indigo-500" /> },
                    { label: "Current Time Zone", value: getTimezoneLabel(user.timezone), icon: <Globe className="size-4 text-indigo-500" /> },
                  ].map((item, idx) => (
                    <div key={idx} className="flex gap-3 items-start p-3 bg-slate-50/50 rounded-xl border border-slate-100">
                      <div className="size-8 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0">
                        {item.icon}
                      </div>
                      <div className="space-y-0.5 min-w-0">
                        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{item.label}</p>
                        <p className="text-xs font-bold text-foreground truncate">{item.value}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-dashed border-slate-100 pt-5 space-y-4">
                  <div>
                    <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">Security & Account Verification</h4>
                    <p className="text-[11px] text-muted-foreground mt-0.5">Ensure security audits and two-factor compliance are in sync.</p>
                  </div>
                  
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 p-3 bg-rose-50/50 border border-rose-100 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="size-8 rounded-lg bg-rose-100 flex items-center justify-center shrink-0 text-rose-600">
                        <ShieldAlert className="size-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-rose-700">Verification Status</p>
                        <p className="text-[10px] text-rose-600/80 mt-0.5 leading-none">Two-Factor Authentication is currently inactive on this profile.</p>
                      </div>
                    </div>
                    <Link href="/dashboard/settings">
                      <Button variant="outline" size="sm" className="h-8 border-rose-200 text-rose-700 hover:bg-rose-100/50 text-[10px] font-bold shrink-0 cursor-pointer">
                        Enable 2FA
                      </Button>
                    </Link>
                  </div>
                </div>

                {/* Actions Footer */}
                <div className="flex justify-end pt-2 border-t border-slate-100 gap-3">
                  <Link href="/dashboard">
                    <Button variant="ghost" size="sm" className="text-xs h-9 cursor-pointer">
                      Return to Dashboard
                    </Button>
                  </Link>
                  <Link href="/dashboard/settings">
                    <Button size="sm" className="text-xs h-9 bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer flex items-center gap-1.5">
                      <Settings className="size-4" /> Edit Profile Details
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>

        </div>
      </div>
    </>
  );
}
