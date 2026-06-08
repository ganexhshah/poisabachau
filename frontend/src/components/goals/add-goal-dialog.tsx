"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Target,
  Calendar,
  CheckCircle,
  X,
  Plus,
  TrendingUp,
  Wallet,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Goal, Goal as GoalType, accounts as accountsApi, Account, goals as goalsApi } from "@/lib/api";

/* ─────────────────────────────────────────── */
/*  Constants                                   */
/* ─────────────────────────────────────────── */

const GOAL_CATEGORIES = [
  "Education",
  "Travel",
  "Vehicle",
  "Home",
  "Emergency Fund",
  "Business",
  "Gadget",
  "Health",
  "Other",
];

const GOAL_ICONS: { label: string; emoji: string; value: string }[] = [
  { label: "Education",      emoji: "🎓", value: "education" },
  { label: "Travel",         emoji: "✈️", value: "travel"    },
  { label: "House",          emoji: "🏠", value: "house"     },
  { label: "Vehicle",        emoji: "🚗", value: "vehicle"   },
  { label: "Laptop",         emoji: "💻", value: "laptop"    },
  { label: "Mobile",         emoji: "📱", value: "mobile"    },
  { label: "Emergency Fund", emoji: "💰", value: "emergency" },
  { label: "Business",       emoji: "📈", value: "business"  },
];

const PRIORITIES = [
  { label: "High",   emoji: "🔴", value: "high",   ring: "ring-red-400",   badge: "bg-red-50 text-red-600"    },
  { label: "Medium", emoji: "🟡", value: "medium", ring: "ring-amber-400", badge: "bg-amber-50 text-amber-700" },
  { label: "Low",    emoji: "🟢", value: "low",    ring: "ring-green-400", badge: "bg-green-50 text-green-700" },
] as const;

/* Quick templates */
interface GoalTemplate {
  emoji: string;
  label: string;
  name: string;
  category: string;
  icon: string;
  targetAmount: string;
  priority: "high" | "medium" | "low";
  description: string;
}

const TEMPLATES: GoalTemplate[] = [
  { emoji: "🎓", label: "Study Abroad",        name: "Study Abroad",        category: "Education",     icon: "education", targetAmount: "2000000", priority: "high",   description: "Save money for Master's degree abroad." },
  { emoji: "🏠", label: "Buy House",           name: "House Down Payment",  category: "Home",          icon: "house",     targetAmount: "5000000", priority: "high",   description: "Save for house down payment." },
  { emoji: "🚗", label: "Buy Bike",            name: "New Bike",            category: "Vehicle",       icon: "vehicle",   targetAmount: "200000",  priority: "medium", description: "Save for a new motorcycle." },
  { emoji: "💻", label: "New Laptop",          name: "New Laptop",          category: "Gadget",        icon: "laptop",    targetAmount: "150000",  priority: "medium", description: "Save for a new laptop for work/study." },
  { emoji: "📱", label: "New Phone",           name: "New Smartphone",      category: "Gadget",        icon: "mobile",    targetAmount: "80000",   priority: "low",    description: "Save for a new smartphone." },
  { emoji: "✈️", label: "International Trip",  name: "International Trip",  category: "Travel",        icon: "travel",    targetAmount: "300000",  priority: "medium", description: "Save for international travel." },
  { emoji: "💰", label: "Emergency Fund",      name: "Emergency Fund",      category: "Emergency Fund",icon: "emergency", targetAmount: "500000",  priority: "high",   description: "6-month emergency fund." },
  { emoji: "📈", label: "Business Investment", name: "Business Investment", category: "Business",      icon: "business",  targetAmount: "1000000", priority: "high",   description: "Save capital for business startup." },
];

/* ─────────────────────────────────────────── */
/*  Helpers                                     */
/* ─────────────────────────────────────────── */

function fmt(n: number) {
  return n.toLocaleString("en-IN", { maximumFractionDigits: 0 });
}

function monthsBetween(from: Date, to: Date): number {
  const months =
    (to.getFullYear() - from.getFullYear()) * 12 +
    (to.getMonth() - from.getMonth());
  return Math.max(1, months);
}

/* ─────────────────────────────────────────── */
/*  Props                                       */
/* ─────────────────────────────────────────── */

interface AddGoalDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  editingGoal?: GoalType | null;
  onSuccess?: () => void;
}

/* ─────────────────────────────────────────── */
/*  Component                                  */
/* ─────────────────────────────────────────── */

export function AddGoalDialog({ isOpen, onOpenChange, editingGoal = null, onSuccess }: AddGoalDialogProps) {
  /* Form */
  const [goalName,       setGoalName]       = useState("");
  const [category,       setCategory]       = useState("Education");
  const [targetAmount,   setTargetAmount]   = useState("");
  const [initialDeposit, setInitialDeposit] = useState("");
  const [targetDate,     setTargetDate]     = useState("");
  const [accountId,      setAccountId]      = useState("");
  const [priority,       setPriority]       = useState<"high" | "medium" | "low">("high");
  const [icon,           setIcon]           = useState("education");
  const [description,    setDescription]    = useState("");
  
  const [accounts,       setAccounts]       = useState<Account[]>([]);
  const [isSuccess,      setIsSuccess]      = useState(false);
  const [isLoading,      setIsLoading]      = useState(false);
  const [error,          setError]          = useState<string | null>(null);

  /* Load Accounts */
  useEffect(() => {
    if (isOpen) {
      accountsApi.list()
        .then(res => setAccounts(res))
        .catch(err => console.error("Failed to load accounts for goal selection:", err));
    }
  }, [isOpen]);

  /* Init on open / edit change */
  useEffect(() => {
    if (editingGoal) {
      setGoalName(editingGoal.name);
      setCategory(editingGoal.category);
      setTargetAmount(String(editingGoal.target_amount));
      setInitialDeposit(""); // omit initial deposit input for edit
      const targetDateRaw = editingGoal.target_date;
      if (targetDateRaw) {
        setTargetDate(new Date(targetDateRaw).toISOString().split("T")[0]);
      } else {
        setTargetDate(new Date().toISOString().split("T")[0]);
      }
      setAccountId(editingGoal.account_id ? String(editingGoal.account_id) : "");
      setPriority(editingGoal.priority || "high");
      setIcon(editingGoal.icon || "education");
      setDescription(editingGoal.description || "");
    } else {
      resetForm();
    }
    setError(null);
    setIsSuccess(false);
  }, [editingGoal, isOpen]);

  /* Smart calculation */
  const calc = useMemo(() => {
    const target  = parseFloat(targetAmount)   || 0;
    const deposit = editingGoal ? Number(editingGoal.saved_amount) : (parseFloat(initialDeposit) || 0);
    const remaining = Math.max(0, target - deposit);

    const today = new Date();
    const end   = targetDate ? new Date(targetDate + "T00:00:00") : null;
    const months = end ? monthsBetween(today, end) : 12;
    const perMonth = months > 0 ? Math.ceil(remaining / months) : 0;
    const perDay   = Math.ceil(remaining / (months * 30));

    const progressPct = target > 0 ? Math.min(100, Math.round((deposit / target) * 100)) : 0;

    return { target, deposit, remaining, months, perMonth, perDay, progressPct };
  }, [targetAmount, initialDeposit, targetDate, editingGoal]);

  /* Preview date */
  const previewDate = targetDate
    ? new Date(targetDate + "T00:00:00").toLocaleDateString("en-IN", {
        day: "2-digit", month: "short", year: "numeric",
      })
    : "—";

  const selectedIcon = GOAL_ICONS.find((i) => i.value === icon);
  const fromAcc = accounts.find((a) => String(a.id) === accountId);

  function applyTemplate(t: GoalTemplate) {
    setGoalName(t.name);
    setCategory(t.category);
    setTargetAmount(t.targetAmount);
    setIcon(t.icon);
    setPriority(t.priority);
    setDescription(t.description);
  }

  function resetForm() {
    setGoalName(""); setCategory("Education"); setTargetAmount("");
    setInitialDeposit(""); setAccountId(""); setPriority("high");
    setIcon("education"); setDescription("");
    const d = new Date(); d.setFullYear(d.getFullYear() + 1);
    setTargetDate(d.toISOString().split("T")[0]);
  }

  async function handleSave(andAnother = false) {
    if (!goalName.trim() || !targetAmount) return;
    setIsLoading(true);
    setError(null);

    const payload = {
      name: goalName,
      category,
      target_amount: parseFloat(targetAmount),
      initial_deposit: parseFloat(initialDeposit || "0"),
      target_date: targetDate,
      account_id: accountId ? Number(accountId) : null,
      priority,
      icon,
      description,
    };

    try {
      if (editingGoal) {
        await goalsApi.update(editingGoal.id, payload);
      } else {
        await goalsApi.create(payload);
      }
      setIsSuccess(true);
      onSuccess?.();

      setTimeout(() => {
        setIsSuccess(false);
        onOpenChange(false);
        if (andAnother && !editingGoal) {
          resetForm();
          setTimeout(() => onOpenChange(true), 150);
        }
      }, 1300);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save goal");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="w-full max-w-3xl max-h-[94vh] overflow-y-auto p-0 gap-0 rounded-2xl">

        {/* ── Header ── */}
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-xl bg-indigo-50 flex items-center justify-center text-xl">🎯</div>
            <DialogTitle className="text-lg font-bold">
              {editingGoal ? "Edit Goal" : "Create New Goal"}
            </DialogTitle>
          </div>
        </DialogHeader>

        {isSuccess ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 animate-in fade-in zoom-in-95 duration-200">
            <CheckCircle className="size-16 text-green-500 animate-bounce" />
            <p className="text-sm font-bold">Goal Saved!</p>
            <p className="text-xs text-muted-foreground">Start saving toward your dream!</p>
          </div>
        ) : (
          <div className="px-6 py-5 space-y-6">

            {/* ── Quick Templates ── */}
            {!editingGoal && (
              <div className="space-y-2">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">🚀 Quick Goal Templates</p>
                <div className="flex flex-wrap gap-1.5">
                  {TEMPLATES.map((t) => (
                    <button
                      key={t.label}
                      type="button"
                      onClick={() => applyTemplate(t)}
                      className={cn(
                        "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition-all duration-150 cursor-pointer",
                        goalName === t.name
                          ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                          : "border-border text-muted-foreground hover:bg-slate-50 hover:text-foreground hover:border-slate-300"
                      )}
                    >
                      <span>{t.emoji}</span><span>{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* ── Two-column form ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              {/* LEFT ── */}
              <div className="space-y-4">

                {/* Goal Name */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                    Goal Name <span className="text-red-500">*</span>
                  </label>
                  <Input
                    required
                    placeholder="e.g. Buy New Laptop"
                    value={goalName}
                    onChange={(e) => setGoalName(e.target.value)}
                    className="h-9 text-xs"
                  />
                  <p className="text-[10px] text-muted-foreground">Emergency Fund · New Bike · Study Abroad</p>
                </div>

                {/* Category */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                    Goal Category <span className="text-red-500">*</span>
                  </label>
                  <Select value={category} onValueChange={(val) => setCategory(val || "")}>
                    <SelectTrigger className="h-9 text-xs font-medium">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {GOAL_CATEGORIES.map((c) => (
                        <SelectItem key={c} value={c} className="text-xs">{c}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Target Amount */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                    Target Amount <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground">Rs.</span>
                    <Input
                      type="number"
                      value={targetAmount}
                      onChange={(e) => setTargetAmount(e.target.value)}
                      placeholder="0"
                      className="h-9 text-xs pl-9 font-bold"
                    />
                  </div>
                </div>

                {/* Initial Deposit */}
                {!editingGoal && (
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                      Initial Deposit <span className="text-muted-foreground font-normal">(Optional)</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground">Rs.</span>
                      <Input
                        type="number"
                        value={initialDeposit}
                        onChange={(e) => setInitialDeposit(e.target.value)}
                        placeholder="0"
                        className="h-9 text-xs pl-9 font-bold"
                      />
                    </div>
                  </div>
                )}

                {/* Target Date */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                    <Calendar className="size-3" /> Target Date <span className="text-red-500">*</span>
                  </label>
                  <Input
                    type="date"
                    value={targetDate}
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="h-9 text-xs font-semibold"
                  />
                </div>

                {/* Saving Account */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                    Link Saving Account <span className="text-muted-foreground font-normal">(Optional)</span>
                  </label>
                  <Select value={accountId} onValueChange={(val) => setAccountId(val || "")}>
                    <SelectTrigger className="h-9 text-xs font-medium">
                      <SelectValue placeholder="Select an account" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none" className="text-xs text-muted-foreground">None</SelectItem>
                      {accounts.map((a) => (
                        <SelectItem key={a.id} value={String(a.id)} className="text-xs">{a.name} (Rs. {Number(a.balance).toLocaleString("en-IN")})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-[10px] text-muted-foreground">Goal deposits will be deducted from this account.</p>
                </div>
              </div>

              {/* RIGHT ── */}
              <div className="space-y-4">

                {/* Priority */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Priority</label>
                  <div className="flex gap-2">
                    {PRIORITIES.map((p) => (
                      <button
                        key={p.value}
                        type="button"
                        onClick={() => setPriority(p.value)}
                        className={cn(
                          "flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg border text-xs font-semibold transition-all duration-150 cursor-pointer",
                          priority === p.value
                            ? `${p.badge} ring-2 ${p.ring} border-transparent`
                            : "border-border text-muted-foreground hover:bg-slate-50"
                        )}
                      >
                        {p.emoji} {p.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Goal Icon */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Goal Icon</label>
                  <div className="grid grid-cols-4 gap-1.5">
                    {GOAL_ICONS.map((ic) => (
                      <button
                        key={ic.value}
                        type="button"
                        onClick={() => setIcon(ic.value)}
                        className={cn(
                          "flex flex-col items-center gap-0.5 py-2 px-1 rounded-lg border text-[10px] font-medium transition-all duration-150 cursor-pointer",
                          icon === ic.value
                            ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                            : "border-border text-muted-foreground hover:bg-slate-50"
                        )}
                      >
                        <span className="text-base">{ic.emoji}</span>
                        <span className="truncate w-full text-center leading-tight">{ic.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Description</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="e.g. Save money for Master's degree abroad."
                    className="w-full h-16 rounded-lg border border-input bg-background p-2.5 text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-500 leading-normal resize-none"
                  />
                </div>

                {/* ── Smart Calculation Card ── */}
                {calc.target > 0 && (
                  <div className="rounded-xl bg-gradient-to-br from-indigo-600 to-indigo-700 p-4 text-white space-y-3">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="size-4" />
                      <p className="text-xs font-bold">Smart Calculation</p>
                    </div>

                    {/* Progress bar */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] opacity-80">
                        <span>Saved: Rs. {fmt(calc.deposit)}</span>
                        <span>{calc.progressPct}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/20">
                        <div
                          className="h-1.5 rounded-full bg-white transition-all duration-500"
                          style={{ width: `${calc.progressPct}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[10px] opacity-80">
                        <span>Target: Rs. {fmt(calc.target)}</span>
                        <span>Remaining: Rs. {fmt(calc.remaining)}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="bg-white/15 rounded-lg p-2 text-center">
                        <p className="text-[9px] opacity-75 flex items-center justify-center gap-1">
                          <Wallet className="size-2.5" /> Need/Month
                        </p>
                        <p className="text-sm font-bold">Rs. {fmt(calc.perMonth)}</p>
                      </div>
                      <div className="bg-white/15 rounded-lg p-2 text-center">
                        <p className="text-[9px] opacity-75 flex items-center justify-center gap-1">
                          <Clock className="size-2.5" /> Need/Day
                        </p>
                        <p className="text-sm font-bold">Rs. {fmt(calc.perDay)}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[10px] opacity-80 bg-white/10 rounded-lg px-3 py-1.5">
                      <span className="flex items-center gap-1">
                        <Calendar className="size-3" /> Deadline:
                      </span>
                      <span className="font-bold">{previewDate}</span>
                      <span className="opacity-70">({calc.months} months)</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* ── Goal Preview Card (full-width) ── */}
            {goalName.trim() && calc.target > 0 && (
              <div className="rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-slate-50 p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="size-12 rounded-xl bg-indigo-100 flex items-center justify-center text-2xl shrink-0">
                      {selectedIcon?.emoji ?? "🎯"}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-foreground">{goalName}</p>
                      <p className="text-[11px] text-muted-foreground">{category} {fromAcc ? `· Linked to ${fromAcc.name}` : ""}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[10px] text-muted-foreground">Target</p>
                    <p className="text-base font-bold text-indigo-700">Rs. {fmt(calc.target)}</p>
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                  {[
                    { label: "Current Saved",   value: `Rs. ${fmt(calc.deposit)}`,   color: "text-green-600" },
                    { label: "Remaining", value: `Rs. ${fmt(calc.remaining)}`, color: "text-red-500"   },
                    { label: "Monthly Need", value: `Rs. ${fmt(calc.perMonth)}`, color: "text-indigo-700" },
                  ].map(({ label, value, color }) => (
                    <div key={label} className="bg-white rounded-lg p-2 border border-border">
                      <p className="text-[9px] text-muted-foreground font-medium">{label}</p>
                      <p className={cn("text-xs font-bold", color)}>{value}</p>
                    </div>
                  ))}
                </div>

                {/* Progress bar */}
                <div className="mt-3 space-y-1">
                  <div className="flex justify-between text-[10px] text-muted-foreground">
                    <span>Progress</span>
                    <span className="font-bold text-indigo-600">{calc.progressPct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-indigo-100">
                    <div
                      className="h-2 rounded-full bg-indigo-500 transition-all duration-700"
                      style={{ width: `${calc.progressPct}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-muted-foreground">
                    <span>Deadline: {previewDate}</span>
                    <span>{calc.months} months · Rs. {fmt(calc.perDay)}/day</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Footer ── */}
        {!isSuccess && (
          <DialogFooter className="px-6 py-4 border-t border-border flex flex-col sm:flex-row gap-2">
            <div className="flex flex-col gap-1 w-full sm:w-auto text-left">
              {error && (
                <p className="text-[11px] text-red-500 font-semibold mb-2">
                  ⚠ {error}
                </p>
              )}
              <Button
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="text-xs h-9 cursor-pointer"
                disabled={isLoading}
              >
                <X className="size-3.5 mr-1.5" /> Cancel
              </Button>
            </div>
            <div className="flex gap-2 ml-auto items-center">
              {!editingGoal && (
                <Button
                  variant="outline"
                  onClick={() => handleSave(true)}
                  disabled={!goalName.trim() || !targetAmount || isLoading}
                  className="text-xs h-9 border-indigo-200 text-indigo-700 hover:bg-indigo-50 cursor-pointer"
                >
                  Save &amp; Add Another
                </Button>
              )}
              <Button
                onClick={() => handleSave(false)}
                disabled={!goalName.trim() || !targetAmount || isLoading}
                className="text-xs h-9 bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer"
              >
                <Target className="size-3.5 mr-1" />
                {isLoading ? "Saving..." : editingGoal ? "Update Goal" : "Create Goal"}
              </Button>
            </div>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
