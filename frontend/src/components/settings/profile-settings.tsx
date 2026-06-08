"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Smile, Moon, Zap, Loader2 } from "lucide-react";
import { auth, storage } from "@/lib/api";

export function ProfileSettings() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [dob, setDob] = useState("");
  const [currency, setCurrency] = useState("inr");
  const [timezone, setTimezone] = useState("ist");
  const [avatarUrl, setAvatarUrl] = useState("");

  const [emojiIcons, setEmojiIcons] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [animations, setAnimations] = useState(true);

  // default preference options loaded from me
  const [defaultPage, setDefaultPage] = useState("dashboard");
  const [dateFormat, setDateFormat] = useState("dd-mmm");
  const [language, setLanguage] = useState("en");
  const [numberFormat, setNumberFormat] = useState("in");
  const [compactView, setCompactView] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    auth.me()
      .then((user) => {
        setName(user.name);
        setEmail(user.email);
        setPhone(user.phone || "");
        setDob(user.dob || "");
        setCurrency(user.currency || "inr");
        setTimezone(user.timezone || "ist");
        setAvatarUrl(user.avatar || "");

        setEmojiIcons(user.emoji_icons !== false);
        setDarkMode(!!user.dark_mode);
        setAnimations(user.animations !== false);
        setDefaultPage(user.default_page || "dashboard");
        setDateFormat(user.date_format || "dd-mmm");
        setLanguage(user.language || "en");
        setNumberFormat(user.number_format || "in");
        setCompactView(!!user.compact_view);
      })
      .catch((err) => console.error("Error loading profile details:", err))
      .finally(() => setIsLoading(false));
  }, []);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const uploadRes = await storage.upload(file, "avatars");
      setAvatarUrl(uploadRes.url);
    } catch (err) {
      console.error("Avatar upload failed:", err);
      alert("Failed to upload avatar");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      // 1. Update Profile Info
      await auth.updateProfile({
        name,
        email,
        phone,
        dob: dob || undefined,
        currency,
        timezone,
        avatar: avatarUrl || undefined,
      });

      // 2. Update Preferences
      await auth.updatePreferences({
        default_page: defaultPage,
        date_format: dateFormat,
        language,
        number_format: numberFormat,
        emoji_icons: emojiIcons,
        dark_mode: darkMode,
        animations,
        compact_view: compactView,
      });

      // Apply theme switch globally if dark mode toggled
      if (darkMode) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }

      alert("Settings saved successfully!");
    } catch (err) {
      console.error("Failed to save settings:", err);
      alert(err instanceof Error ? err.message : "Failed to save settings");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3 text-muted-foreground">
        <Loader2 className="size-6 animate-spin text-indigo-600" />
        <p className="text-xs font-semibold">Loading profile information...</p>
      </div>
    );
  }

  const getInitials = (n: string) => {
    return n
      .split(" ")
      .map((w) => w[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "PT";
  };

  return (
    <form id="profile-form" onSubmit={handleSubmit} className="space-y-4">
      {/* 1. Profile Information */}
      <Card className="shadow-sm">
        <CardContent className="p-5 md:p-6 space-y-6">
          <div>
            <h2 className="text-base font-bold text-foreground">Profile Information</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Manage your personal information and account details.
            </p>
          </div>

          <div className="flex flex-col md:flex-row gap-6 items-start">
            {/* Avatar section */}
            <div className="flex flex-col items-center gap-3 shrink-0 mx-auto md:mx-0">
              <Avatar className="size-20 border-2 border-border shadow-sm">
                {avatarUrl && <AvatarImage src={avatarUrl} alt={name} className="object-cover" />}
                <AvatarFallback className="bg-indigo-100 text-indigo-700 text-xl font-bold">
                  {getInitials(name)}
                </AvatarFallback>
              </Avatar>
              <div className="relative">
                <input
                  type="file"
                  id="avatar-upload"
                  onChange={handleAvatarChange}
                  accept="image/*"
                  className="hidden"
                  disabled={isUploading}
                />
                <label
                  htmlFor="avatar-upload"
                  className="inline-flex items-center justify-center rounded-md text-xs font-semibold h-8 border border-indigo-200 text-indigo-600 bg-transparent hover:bg-indigo-50/50 px-3 cursor-pointer select-none"
                >
                  {isUploading ? "Uploading..." : "Change Photo"}
                </label>
              </div>
            </div>

            {/* Form grid */}
            <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-muted-foreground">Full Name</label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="h-9 text-xs"
                />
              </div>
              
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-muted-foreground">Email Address</label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="h-9 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-muted-foreground">Phone Number</label>
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +977 9876543210"
                  className="h-9 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-muted-foreground">Date of Birth</label>
                <div className="relative">
                  <Input
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="h-9 text-xs pr-8"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-muted-foreground">Currency</label>
                <Select value={currency} onValueChange={(val) => setCurrency(val || "inr")}>
                  <SelectTrigger className="h-9 text-xs font-medium border border-input">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="inr" className="text-xs">Indian Rupee (₹)</SelectItem>
                    <SelectItem value="usd" className="text-xs">US Dollar ($)</SelectItem>
                    <SelectItem value="eur" className="text-xs">Euro (€)</SelectItem>
                    <SelectItem value="npr" className="text-xs">Nepalese Rupee (Rs.)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-muted-foreground">Time Zone</label>
                <Select value={timezone} onValueChange={(val) => setTimezone(val || "ist")}>
                  <SelectTrigger className="h-9 text-xs font-medium border border-input">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ist" className="text-xs">(GMT+05:30) India Standard Time</SelectItem>
                    <SelectItem value="gmt" className="text-xs">(GMT+00:00) Greenwich Mean Time</SelectItem>
                    <SelectItem value="est" className="text-xs">(GMT-05:00) Eastern Standard Time</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 2. Preferences Toggle Quick Actions */}
      <Card className="shadow-sm">
        <CardContent className="p-5 md:p-6 space-y-6">
          <div>
            <h2 className="text-base font-bold text-foreground">Preferences</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Customize your app experience.
            </p>
          </div>

          <div className="space-y-3.5 pt-2">
            {/* Show Emoji Icons */}
            <div className="flex items-center justify-between">
              <div className="flex items-start gap-3">
                <div className="size-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                  <Smile className="size-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-foreground leading-tight">Show Emoji Icons</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight">Display emoji icons for categories and transactions</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={emojiIcons}
                  onChange={(e) => setEmojiIcons(e.target.checked)}
                />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>

            {/* Enable Dark Mode */}
            <div className="flex items-center justify-between">
              <div className="flex items-start gap-3">
                <div className="size-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                  <Moon className="size-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-foreground leading-tight">Enable Dark Mode</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight">Switch to dark theme</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={darkMode}
                  onChange={(e) => setDarkMode(e.target.checked)}
                />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>

            {/* Enable Animations */}
            <div className="flex items-center justify-between">
              <div className="flex items-start gap-3">
                <div className="size-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                  <Zap className="size-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-foreground leading-tight">Enable Animations</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight">Show smooth transitions and animations</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={animations}
                  onChange={(e) => setAnimations(e.target.checked)}
                />
                <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>
          </div>

          {isSaving && (
            <div className="text-center text-xs text-indigo-600 font-bold flex items-center justify-center gap-1">
              <Loader2 className="size-3.5 animate-spin" /> Saving changes...
            </div>
          )}
        </CardContent>
      </Card>
    </form>
  );
}
