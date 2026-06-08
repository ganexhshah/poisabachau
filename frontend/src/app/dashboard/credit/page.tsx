"use client";

import { useState } from "react";
import { PageHeader } from "@/components/dashboard/page-header";
import { CreditGaveSection } from "@/components/credit/credit-gave-section";
import { CreditTookSection } from "@/components/credit/credit-took-section";
import { cn } from "@/lib/utils";

const TABS = ["You Gave Credit", "You Took Credit"] as const;
type Tab = typeof TABS[number];

// Sidebar overview data
const overview = {
  totalGave: 12750,
  totalTook: 8250,
  net: 4500,
};

export default function CreditPage() {
  const [activeTab, setActiveTab] = useState<Tab>("You Gave Credit");

  return (
    <>
      <PageHeader
        title="Credit (Given/Take)"
        breadcrumb={[{ label: "Dashboard", href: "/dashboard" }]}
        ctaLabel="Add Credit"
        ctaColorClass="bg-indigo-600"
        ctaHoverClass="hover:bg-indigo-700"
      />
      <div className="p-3 md:p-5 space-y-4 min-w-0">
        {/* Tabs */}
        <div className="flex items-center gap-1 border-b border-border">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "px-4 py-2.5 text-sm font-medium transition-all duration-150 border-b-2 -mb-px",
                activeTab === tab
                  ? "border-indigo-600 text-indigo-700"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Main content + sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Main section */}
          <div className="lg:col-span-9">
            {activeTab === "You Gave Credit" ? (
              <CreditGaveSection />
            ) : (
              <CreditTookSection />
            )}
          </div>

          {/* Sidebar overview */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-xl border border-border shadow-sm p-4 space-y-4">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Overview</h3>

              <div className="space-y-3">
                <div>
                  <p className="text-xs text-muted-foreground">Total You Gave</p>
                  <p className="text-xl font-bold text-green-600">₹{overview.totalGave.toLocaleString()}.00</p>
                </div>
                <div className="h-px bg-border" />
                <div>
                  <p className="text-xs text-muted-foreground">Total You Took</p>
                  <p className="text-xl font-bold text-red-500">₹{overview.totalTook.toLocaleString()}.00</p>
                </div>
                <div className="h-px bg-border" />
                <div>
                  <p className="text-xs text-muted-foreground">Net Position</p>
                  <p className={cn("text-xl font-bold", overview.net >= 0 ? "text-green-600" : "text-red-500")}>
                    {overview.net >= 0 ? "+" : ""}₹{overview.net.toLocaleString()}.00
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {overview.net >= 0 ? "Positive means people owe you" : "Negative means you owe others"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
