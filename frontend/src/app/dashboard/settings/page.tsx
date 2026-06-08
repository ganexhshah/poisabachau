"use client";

import { useState } from "react";
import { PageHeader } from "@/components/dashboard/page-header";
import { ProfileSettings } from "@/components/settings/profile-settings";
import { SettingsSidebar } from "@/components/settings/settings-sidebar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PreferencesTab } from "@/components/settings/preferences-tab";
import { NotificationsTab } from "@/components/settings/notifications-tab";
import { SecurityTab } from "@/components/settings/security-tab";
import { DataBackupTab } from "@/components/settings/data-backup-tab";
import { SubscriptionTab } from "@/components/settings/subscription-tab";
import { AboutTab } from "@/components/settings/about-tab";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("profile");

  const handleCtaClick = () => {
    // find active tab form and trigger submit
    const activeForm = document.getElementById(`${activeTab}-form`) as HTMLFormElement | null;
    if (activeForm) {
      activeForm.requestSubmit();
    }
  };

  return (
    <>
      <PageHeader
        title="Settings"
        breadcrumb={[{ label: "Dashboard", href: "/dashboard" }]}
        ctaLabel="Save Changes"
        ctaColorClass="bg-indigo-600"
        ctaHoverClass="hover:bg-indigo-700"
        onCtaClick={handleCtaClick}
      />
      
      <div className="space-y-4 min-w-0 p-3 md:p-5">
        {/* Settings Navigation Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-4">
          <div className="border-b border-border pb-1">
            <TabsList className="bg-transparent h-auto p-0 flex justify-start gap-1 overflow-x-auto scrollbar-hide">
              <TabsTrigger
                value="profile"
                className="text-xs font-semibold px-4 py-2 border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:text-indigo-600 data-[state=active]:bg-transparent rounded-none"
              >
                Profile
              </TabsTrigger>
              <TabsTrigger
                value="preferences"
                className="text-xs font-semibold px-4 py-2 border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:text-indigo-600 data-[state=active]:bg-transparent rounded-none"
              >
                Preferences
              </TabsTrigger>
              <TabsTrigger
                value="notifications"
                className="text-xs font-semibold px-4 py-2 border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:text-indigo-600 data-[state=active]:bg-transparent rounded-none"
              >
                Notifications
              </TabsTrigger>
              <TabsTrigger
                value="security"
                className="text-xs font-semibold px-4 py-2 border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:text-indigo-600 data-[state=active]:bg-transparent rounded-none"
              >
                Security
              </TabsTrigger>
              <TabsTrigger
                value="data-backup"
                className="text-xs font-semibold px-4 py-2 border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:text-indigo-600 data-[state=active]:bg-transparent rounded-none"
              >
                Data & Backup
              </TabsTrigger>
              <TabsTrigger
                value="subscription"
                className="text-xs font-semibold px-4 py-2 border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:text-indigo-600 data-[state=active]:bg-transparent rounded-none"
              >
                Subscription
              </TabsTrigger>
              <TabsTrigger
                value="about"
                className="text-xs font-semibold px-4 py-2 border-b-2 border-transparent data-[state=active]:border-indigo-600 data-[state=active]:text-indigo-600 data-[state=active]:bg-transparent rounded-none"
              >
                About
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="profile" className="outline-none">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              {/* Left Column: Profile & Preferences */}
              <div className="lg:col-span-2">
                <ProfileSettings />
              </div>
              
              {/* Right Column: Sidebar Widgets */}
              <div className="lg:col-span-1">
                <SettingsSidebar />
              </div>
            </div>
          </TabsContent>
          <TabsContent value="preferences" className="outline-none">
            <PreferencesTab />
          </TabsContent>
          <TabsContent value="notifications" className="outline-none">
            <NotificationsTab />
          </TabsContent>
          <TabsContent value="security" className="outline-none">
            <SecurityTab />
          </TabsContent>
          <TabsContent value="data-backup" className="outline-none">
            <DataBackupTab />
          </TabsContent>
          <TabsContent value="subscription" className="outline-none">
            <SubscriptionTab />
          </TabsContent>
          <TabsContent value="about" className="outline-none">
            <AboutTab />
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
