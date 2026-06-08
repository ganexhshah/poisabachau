"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Bell,
  CalendarClock,
  Sparkles,
  ShieldCheck,
  Trash2,
  CheckCheck,
  CheckCircle2,
  Trash,
  ChevronRight,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { notifications as apiNotifications, DBNotification } from "@/lib/api";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<DBNotification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "unread" | "reminder" | "updates">("all");

  const fetchNotifications = () => {
    setIsLoading(true);
    apiNotifications.list()
      .then((res) => {
        setNotifications(res);
      })
      .catch((err) => console.error("Failed to load notifications:", err))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAsRead = (id: number) => {
    apiNotifications.markRead(id)
      .then(() => {
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, read: true } : n))
        );
      })
      .catch((err) => console.error("Failed to mark notification as read:", err));
  };

  const handleMarkAllRead = () => {
    apiNotifications.markAllRead()
      .then(() => {
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      })
      .catch((err) => console.error("Failed to mark all as read:", err));
  };

  const handleDelete = (id: number) => {
    apiNotifications.delete(id)
      .then(() => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
      })
      .catch((err) => console.error("Failed to delete notification:", err));
  };

  const handleClearAll = () => {
    apiNotifications.clearAll()
      .then(() => {
        setNotifications([]);
      })
      .catch((err) => console.error("Failed to clear notifications:", err));
  };

  const filtered = notifications.filter((n) => {
    if (filter === "unread") return !n.read;
    if (filter === "reminder") return n.type === "reminder";
    if (filter === "updates") return n.type === "goal" || n.type === "system" || n.type === "security";
    return true;
  });

  const getIcon = (type: string) => {
    switch (type) {
      case "reminder":
        return <CalendarClock className="size-4 text-purple-600" />;
      case "goal":
        return <Sparkles className="size-4 text-emerald-600" />;
      case "security":
        return <ShieldCheck className="size-4 text-rose-600" />;
      default:
        return <Bell className="size-4 text-blue-600" />;
    }
  };

  const getIconBg = (type: string) => {
    switch (type) {
      case "reminder":
        return "bg-purple-100/60";
      case "goal":
        return "bg-emerald-100/60";
      case "security":
        return "bg-rose-100/60";
      default:
        return "bg-blue-100/60";
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      const now = new Date();
      const diffMs = now.getTime() - d.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);

      if (diffMins < 1) return "Just now";
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffDays === 1) return "Yesterday";
      if (diffDays < 7) return `${diffDays}d ago`;

      return d.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  if (isLoading) {
    return (
      <>
        <PageHeader
          title="Notifications"
          breadcrumb={[{ label: "Dashboard", href: "/dashboard" }]}
          ctaLabel="Mark all as read"
          ctaColorClass="bg-indigo-600"
          ctaHoverClass="hover:bg-indigo-700"
        />
        <div className="flex flex-col items-center justify-center py-40 gap-3 text-muted-foreground animate-pulse">
          <Loader2 className="size-8 animate-spin text-indigo-600" />
          <p className="text-xs font-semibold">Loading notifications...</p>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Notifications"
        breadcrumb={[{ label: "Dashboard", href: "/dashboard" }]}
        ctaLabel="Mark all as read"
        ctaColorClass="bg-indigo-600"
        ctaHoverClass="hover:bg-indigo-700"
        onCtaClick={handleMarkAllRead}
      />

      <div className="space-y-4 min-w-0 p-3 md:p-5 animate-in fade-in duration-300">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          
          {/* Left Panel: Filters */}
          <div className="lg:col-span-3 space-y-3">
            <Card className="shadow-sm border-border bg-white rounded-2xl">
              <CardContent className="p-4 space-y-1">
                {[
                  { id: "all", label: "All Notifications", count: notifications.length },
                  { id: "unread", label: "Unread", count: unreadCount },
                  { id: "reminder", label: "Bill Reminders", count: notifications.filter((n) => n.type === "reminder").length },
                  { id: "updates", label: "System & Updates", count: notifications.filter((n) => n.type === "goal" || n.type === "system" || n.type === "security").length },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setFilter(item.id as any)}
                    className={cn(
                      "w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer",
                      filter === item.id
                        ? "bg-indigo-50 text-indigo-700 font-bold border-l-2 border-indigo-600 rounded-l-none pl-[calc(0.75rem-2px)]"
                        : "text-muted-foreground hover:bg-slate-50 hover:text-foreground"
                    )}
                  >
                    <span>{item.label}</span>
                    {item.count > 0 && (
                      <Badge variant="secondary" className={cn(
                        "text-[10px] font-extrabold px-1.5 py-0.5 rounded-md",
                        item.id === "unread" ? "bg-red-50 text-red-500" : "bg-slate-100 text-slate-500"
                      )}>
                        {item.count}
                      </Badge>
                    )}
                  </button>
                ))}
              </CardContent>
            </Card>

            <Button
              variant="outline"
              size="sm"
              onClick={handleClearAll}
              disabled={notifications.length === 0}
              className="w-full text-xs h-9 text-red-500 border-red-100 hover:bg-red-50 hover:text-red-600 flex items-center justify-center gap-1.5 cursor-pointer font-bold rounded-xl"
            >
              <Trash className="size-4" /> Clear All Inbox
            </Button>
          </div>

          {/* Right Panel: Notifications List */}
          <div className="lg:col-span-9 space-y-3">
            <Card className="shadow-sm border-border bg-white rounded-2xl overflow-hidden">
              <CardContent className="p-0">
                {filtered.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-20 gap-3 text-muted-foreground text-center">
                    <div className="size-12 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center shadow-inner">
                      <Bell className="size-6 text-slate-300" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground leading-tight">Inbox is empty</p>
                      <p className="text-xs text-muted-foreground mt-0.5 leading-tight">No notifications match your active filter.</p>
                    </div>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {filtered.map((item) => (
                      <div
                        key={item.id}
                        className={cn(
                          "p-4 md:p-5 flex gap-4 transition-colors group relative hover:bg-slate-50/50",
                          !item.read ? "bg-indigo-50/10" : ""
                        )}
                      >
                        {/* Unread indicator dot */}
                        {!item.read && (
                          <span className="absolute left-1.5 top-1/2 -translate-y-1/2 size-2 bg-indigo-600 rounded-full shadow-sm" />
                        )}

                        {/* Icon */}
                        <div className={cn("size-9 rounded-xl flex items-center justify-center shrink-0 border border-slate-100/20", getIconBg(item.type))}>
                          {getIcon(item.type)}
                        </div>

                        {/* Details */}
                        <div className="flex-1 space-y-1 min-w-0 pr-8">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className={cn("text-xs font-bold text-foreground leading-tight", !item.read ? "font-black" : "")}>
                              {item.title}
                            </h4>
                            <span className="text-[10px] text-muted-foreground leading-none">{formatDate(item.created_at)}</span>
                          </div>
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            {item.description}
                          </p>
                        </div>

                        {/* Hover Actions */}
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {!item.read && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleMarkAsRead(item.id)}
                              className="size-8 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 cursor-pointer"
                              title="Mark as read"
                            >
                              <CheckCheck className="size-4" />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(item.id)}
                            className="size-8 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="flex justify-between items-center px-1">
              <Link href="/dashboard">
                <Button variant="ghost" size="sm" className="text-xs h-9 cursor-pointer flex items-center gap-1">
                  <ArrowLeft className="size-3.5" /> Return to Dashboard
                </Button>
              </Link>
              {unreadCount > 0 && (
                <span className="text-[11px] text-indigo-650 font-bold flex items-center gap-1">
                  <CheckCircle2 className="size-3.5 text-indigo-600" /> You have {unreadCount} unread messages
                </span>
              )}
            </div>
          </div>

        </div>
      </div>
    </>
  );
}
