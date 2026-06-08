"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Smile, Moon, Zap, TableProperties, Sun, Monitor, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { auth } from "@/lib/api";

export function PreferencesTab() {
  const [theme, setTheme] = useState<"light" | "dark" | "system">("light");
  const [defaultPage, setDefaultPage] = useState("dashboard");
  const [dateFormat, setDateFormat] = useState("dd-mmm");
  const [language, setLanguage] = useState("en");
  const [numberFormat, setNumberFormat] = useState("in");
  
  const [emojiIcons, setEmojiIcons] = useState(true);
  const [animations, setAnimations] = useState(true);
  const [compactView, setCompactView] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    auth.me()
      .then((user) => {
        setTheme(user.dark_mode ? "dark" : "light");
        setDefaultPage(user.default_page || "dashboard");
        setDateFormat(user.date_format || "dd-mmm");
        setLanguage(user.language || "en");
        setNumberFormat(user.number_format || "in");
        setEmojiIcons(user.emoji_icons !== false);
        setAnimations(user.animations !== false);
        setCompactView(!!user.compact_view);
      })
      .catch((err) => console.error("Error loading user preferences:", err))
      .finally(() => setIsLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const darkMode = theme === "dark";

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

      // Apply theme switch globally
      if (darkMode) {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }

      alert("Preferences saved successfully!");
    } catch (err) {
      console.error("Failed to save preferences:", err);
      alert(err instanceof Error ? err.message : "Failed to save preferences");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-3 text-muted-foreground">
        <Loader2 className="size-6 animate-spin text-indigo-600" />
        <p className="text-xs font-semibold">Loading preferences...</p>
      </div>
    );
  }

  return (
    <form id="preferences-form" onSubmit={handleSubmit}>
      <Card className="shadow-sm">
        <CardContent className="p-5 md:p-6 space-y-6">
          <div>
            <h2 className="text-base font-bold text-foreground">Preferences</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Customize your PaisaTrack app experience and UI styling.
            </p>
          </div>

          {/* Theme Select Visual Cards */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-muted-foreground">App Theme</label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: "light", label: "Light", icon: <Sun className="size-4" /> },
                { id: "dark", label: "Dark", icon: <Moon className="size-4" /> },
                { id: "system", label: "System", icon: <Monitor className="size-4" /> },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTheme(t.id as any)}
                  className={cn(
                    "flex flex-col items-center gap-2 p-3 rounded-xl border text-xs font-semibold transition-all duration-150 outline-none cursor-pointer",
                    theme === t.id
                      ? "bg-indigo-50 border-indigo-600 text-indigo-700 font-bold shadow-sm"
                      : "border-border text-muted-foreground hover:bg-slate-50"
                  )}
                >
                  {t.icon}
                  <span>{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* regional settings */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-muted-foreground">Default Home Page</label>
              <Select value={defaultPage} onValueChange={(val) => setDefaultPage(val || "dashboard")}>
                <SelectTrigger className="h-9 text-xs font-medium border border-input">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dashboard" className="text-xs">Dashboard</SelectItem>
                  <SelectItem value="expenses" className="text-xs">Expenses</SelectItem>
                  <SelectItem value="income" className="text-xs">Income</SelectItem>
                  <SelectItem value="calendar" className="text-xs">Calendar</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-muted-foreground">Date Format</label>
              <Select value={dateFormat} onValueChange={(val) => setDateFormat(val || "dd-mmm")}>
                <SelectTrigger className="h-9 text-xs font-medium border border-input">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dd-mmm" className="text-xs">DD MMM YYYY (23 May 2024)</SelectItem>
                  <SelectItem value="mm-dd" className="text-xs">MM/DD/YYYY</SelectItem>
                  <SelectItem value="yy-mm" className="text-xs">YYYY-MM-DD</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-muted-foreground">Language</label>
              <Select value={language} onValueChange={(val) => setLanguage(val || "en")}>
                <SelectTrigger className="h-9 text-xs font-medium border border-input">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en" className="text-xs">English</SelectItem>
                  <SelectItem value="ne" className="text-xs">Nepali</SelectItem>
                  <SelectItem value="es" className="text-xs">Spanish</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-muted-foreground">Number Format</label>
              <Select value={numberFormat} onValueChange={(val) => setNumberFormat(val || "in")}>
                <SelectTrigger className="h-9 text-xs font-medium border border-input">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="in" className="text-xs">1,23,456.78</SelectItem>
                  <SelectItem value="us" className="text-xs">123,456.78</SelectItem>
                  <SelectItem value="eu" className="text-xs">123.456,78</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Toggle Switches */}
          <div className="space-y-3.5 pt-4 border-t border-slate-100">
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

            {/* Compact View */}
            <div className="flex items-center justify-between">
              <div className="flex items-start gap-3">
                <div className="size-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                  <TableProperties className="size-4" />
                </div>
                <div>
                  <p className="text-xs font-bold text-foreground leading-tight">Compact Table Row height</p>
                  <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight">Reduce vertical heights of data listings and tables</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={compactView}
                  onChange={(e) => setCompactView(e.target.checked)}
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
