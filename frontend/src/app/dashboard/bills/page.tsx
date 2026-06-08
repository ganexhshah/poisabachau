"use client";

import { useState, useEffect } from "react";
import {
  FileText,
  Clock,
  AlertCircle,
  CheckCircle2,
  Wallet,
} from "lucide-react";
import { SummaryStatCard } from "@/components/dashboard/summary-stat-card";
import { PageHeader } from "@/components/dashboard/page-header";
import { BillsTable } from "@/components/bills/bills-table";
import { AttachmentsTable } from "@/components/bills/attachments-table";
import { AddEventDialog } from "@/components/calendar/add-event-dialog";
import { events as eventsApi, CalendarEvent } from "@/lib/api";

export default function BillsPage() {
  const [reloadKey, setReloadKey] = useState(0);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [stats, setStats] = useState({
    totalCount: 0,
    dueSoonCount: 0,
    overdueCount: 0,
    overdueAmount: 0,
    paidCount: 0,
    paidAmount: 0,
    totalAmount: 0,
  });

  const handleReload = () => {
    setReloadKey((k) => k + 1);
  };

  useEffect(() => {
    eventsApi.list("type=Bill")
      .then((res) => {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
        const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
        now.setHours(0, 0, 0, 0);

        let totalCount = 0;
        let dueSoonCount = 0;
        let overdueCount = 0;
        let overdueAmount = 0;
        let paidCount = 0;
        let paidAmount = 0;
        let totalAmount = 0;

        res.forEach((bill) => {
          const dueDate = new Date(bill.date + "T00:00:00");
          const amount = Number(bill.amount || 0);

          const isThisMonth = dueDate >= startOfMonth && dueDate <= endOfMonth;

          if (isThisMonth) {
            totalCount++;
            totalAmount += amount;

            if (bill.is_paid) {
              paidCount++;
              paidAmount += amount;
            }
          }

          if (!bill.is_paid) {
            if (dueDate < now) {
              overdueCount++;
              overdueAmount += amount;
            } else if (dueDate >= now && dueDate <= sevenDaysFromNow) {
              dueSoonCount++;
            }
          }
        });

        setStats({
          totalCount,
          dueSoonCount,
          overdueCount,
          overdueAmount,
          paidCount,
          paidAmount,
          totalAmount,
        });
      })
      .catch((err) => console.error("Failed to load bills statistics:", err));
  }, [reloadKey]);

  const billStats = [
    {
      title: "Total Bills",
      value: String(stats.totalCount),
      subtitle: "This Month",
      subtitleValue: `${stats.totalCount} entries`,
      changePercent: 0,
      changePositive: true,
      icon: <FileText className="size-5" />,
      iconBg: "bg-indigo-100",
      iconColor: "text-indigo-600",
    },
    {
      title: "Due Soon",
      value: String(stats.dueSoonCount),
      subtitle: "Next 7 Days",
      subtitleValue: `${stats.dueSoonCount} bills`,
      changePercent: 0,
      changePositive: false,
      icon: <Clock className="size-5" />,
      iconBg: "bg-orange-100",
      iconColor: "text-orange-500",
    },
    {
      title: "Overdue Bills",
      value: String(stats.overdueCount),
      subtitle: "Total Overdue",
      subtitleValue: `₹${stats.overdueAmount.toLocaleString()}`,
      changePercent: 0,
      changePositive: false,
      icon: <AlertCircle className="size-5" />,
      iconBg: "bg-red-100",
      iconColor: "text-red-500",
    },
    {
      title: "Paid Bills",
      value: String(stats.paidCount),
      subtitle: "This Month",
      subtitleValue: `₹${stats.paidAmount.toLocaleString()}`,
      changePercent: 0,
      changePositive: true,
      icon: <CheckCircle2 className="size-5" />,
      iconBg: "bg-green-100",
      iconColor: "text-green-600",
    },
    {
      title: "Total Amount",
      value: `₹${stats.totalAmount.toLocaleString()}`,
      subtitle: "This Month",
      subtitleValue: `₹${stats.totalAmount.toLocaleString()}`,
      changePercent: 0,
      changePositive: true,
      icon: <Wallet className="size-5" />,
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
    },
  ];

  return (
    <>
      <PageHeader
        title="Bills & Attachments"
        breadcrumb={[{ label: "Dashboard", href: "/dashboard" }]}
        ctaLabel="Add Bill"
        ctaColorClass="bg-indigo-600"
        ctaHoverClass="hover:bg-indigo-700"
        onCtaClick={() => setIsAddOpen(true)}
      />
      <div className="space-y-4 min-w-0 p-3 md:p-5">
        {/* Stat Cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {billStats.map((stat) => (
            <SummaryStatCard key={stat.title} {...stat} />
          ))}
        </div>

        {/* Bills Table */}
        <BillsTable reloadKey={reloadKey} onReload={handleReload} />

        {/* Attachments Table */}
        <AttachmentsTable reloadKey={reloadKey} onReload={handleReload} />
      </div>

      {/* Add Bill Dialog */}
      <AddEventDialog
        isOpen={isAddOpen}
        onOpenChange={setIsAddOpen}
        defaultType="Bill"
        onSuccess={handleReload}
      />
    </>
  );
}
