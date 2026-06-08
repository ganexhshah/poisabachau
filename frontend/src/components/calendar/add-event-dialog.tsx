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
  Calendar,
  Clock,
  Upload,
  CheckCircle,
  X,
  Plus,
  CalendarClock,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  events as eventsApi,
  categories as categoriesApi,
  accounts as accountsApi,
  storage as storageApi,
  Account,
  CalendarEvent,
} from "@/lib/api";

/* ─────────────────────────────────────────── */
/*  Constants                                   */
/* ─────────────────────────────────────────── */

const EVENT_TYPES = [
  "Bill",
  "Income",
  "Expense",
  "Savings",
  "Goal Reminder",
  "Credit Collection",
  "Credit Payment",
  "Investment",
  "Personal",
  "Other",
] as const;

const REMINDERS = [
  "Same Day",
  "1 Day Before",
  "3 Days Before",
  "7 Days Before",
];

const REPEATS = [
  "No Repeat",
  "Daily",
  "Weekly",
  "Monthly",
  "Yearly",
];

const PRIORITIES = [
  { label: "Low",    emoji: "🟢", value: "low"    },
  { label: "Medium", emoji: "🟡", value: "medium" },
  { label: "High",   emoji: "🔴", value: "high"   },
];

/* Quick-fill templates */
interface EventTemplate {
  emoji: string;
  label: string;
  name: string;
  type: string;
  category: string;
  amount: string;
  account: string;
  reminder: string;
  repeat: string;
  priority: string;
}

const TEMPLATES: EventTemplate[] = [
  {
    emoji: "⚡", label: "Electricity Bill",
    name: "Electricity Bill",      type: "Bill",     category: "Utilities",
    amount: "1250",  account: "eSewa",        reminder: "1 Day Before",
    repeat: "Monthly", priority: "medium",
  },
  {
    emoji: "💧", label: "Water Bill",
    name: "Water Bill",            type: "Bill",     category: "Utilities",
    amount: "450",   account: "Cash in Hand", reminder: "1 Day Before",
    repeat: "Monthly", priority: "medium",
  },
  {
    emoji: "🌐", label: "Internet Bill",
    name: "Internet Bill",         type: "Bill",     category: "Utilities",
    amount: "799",   account: "Bank Account", reminder: "3 Days Before",
    repeat: "Monthly", priority: "medium",
  },
  {
    emoji: "📱", label: "Mobile Recharge",
    name: "Mobile Recharge",       type: "Bill",     category: "Utilities",
    amount: "649",   account: "eSewa",        reminder: "Same Day",
    repeat: "Monthly", priority: "low",
  },
  {
    emoji: "🏠", label: "Rent",
    name: "Monthly Rent",          type: "Bill",     category: "Rent",
    amount: "15000", account: "Bank Account", reminder: "7 Days Before",
    repeat: "Monthly", priority: "high",
  },
  {
    emoji: "💰", label: "Salary",
    name: "Monthly Salary",        type: "Income",   category: "Salary",
    amount: "50000", account: "Bank Account", reminder: "1 Day Before",
    repeat: "Monthly", priority: "high",
  },
  {
    emoji: "🎯", label: "Goal Reminder",
    name: "Goal Savings Deposit",  type: "Goal Reminder", category: "Savings",
    amount: "5000",  account: "Bank Account", reminder: "Same Day",
    repeat: "Monthly", priority: "medium",
  },
];

/* ─────────────────────────────────────────── */
/*  Props                                       */
/* ─────────────────────────────────────────── */

interface AddEventDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  defaultDate?: string;
  defaultType?: string;
  eventToEdit?: CalendarEvent | null;
  onSuccess?: () => void;
}

/* ─────────────────────────────────────────── */
/*  Component                                  */
/* ─────────────────────────────────────────── */

export function AddEventDialog({
  isOpen,
  onOpenChange,
  defaultDate,
  defaultType,
  eventToEdit,
  onSuccess
}: AddEventDialogProps) {
  /* Form state */
  const [eventName,   setEventName]   = useState("");
  const [eventType,   setEventType]   = useState("Bill");
  const [date,        setDate]        = useState("");
  const [time,        setTime]        = useState("10:00");
  const [amount,      setAmount]      = useState("");
  const [category,    setCategory]    = useState("");
  const [account,     setAccount]     = useState("");
  const [reminder,    setReminder]    = useState("1 Day Before");
  const [reminderOn,  setReminderOn]  = useState(true);
  const [repeat,      setRepeat]      = useState("No Repeat");
  const [priority,    setPriority]    = useState("medium");
  const [description, setDescription] = useState("");
  const [attachment,  setAttachment]  = useState<File | null>(null);
  const [existingAttachmentUrl, setExistingAttachmentUrl] = useState("");
  
  const [categoriesList, setCategoriesList] = useState<any[]>([]);
  const [accountsList, setAccountsList] = useState<Account[]>([]);
  const [isSuccess,   setIsSuccess]   = useState(false);
  const [isLoading,   setIsLoading]   = useState(false);
  const [error,       setError]       = useState<string | null>(null);

  /* Reset / init on open */
  useEffect(() => {
    if (isOpen) {
      // Load categories and accounts
      categoriesApi.list()
        .then(res => setCategoriesList(res))
        .catch(err => console.error("Error loading categories:", err));

      accountsApi.list()
        .then(res => {
          setAccountsList(res);
          if (res.length > 0 && !eventToEdit) {
            setAccount(String(res[0].id));
          }
        })
        .catch(err => console.error("Error loading accounts:", err));

      if (eventToEdit) {
        setEventName(eventToEdit.name);
        setEventType(eventToEdit.type);
        setDate(eventToEdit.date);
        setTime(eventToEdit.time ? eventToEdit.time.slice(0, 5) : "10:00");
        setAmount(eventToEdit.amount ? String(eventToEdit.amount) : "");
        setCategory(eventToEdit.category_id ? String(eventToEdit.category_id) : "");
        setAccount(eventToEdit.account_id ? String(eventToEdit.account_id) : "");
        setReminder(eventToEdit.reminder || "1 Day Before");
        setReminderOn(!!eventToEdit.reminder);
        setRepeat(eventToEdit.repeat_event || "No Repeat");
        setPriority(eventToEdit.priority || "medium");
        setDescription(eventToEdit.description || "");
        setExistingAttachmentUrl(eventToEdit.attachment || "");
      } else {
        resetForm();
        const d = defaultDate || new Date().toISOString().split("T")[0];
        setDate(d);
        if (defaultType) {
          setEventType(defaultType);
        }
      }
      setIsSuccess(false);
      setError(null);
    }
  }, [isOpen, defaultDate, defaultType, eventToEdit]);

  // Filter categories by type
  const filteredCategories = useMemo(() => {
    return categoriesList.filter((c) => {
      const isIncomeType = eventType === "Income";
      if (isIncomeType) {
        return c.type === "income" || c.type === "both";
      } else {
        return c.type === "expense" || c.type === "both";
      }
    });
  }, [categoriesList, eventType]);

  // Set default category when category list loads or changes
  useEffect(() => {
    if (filteredCategories.length > 0 && !category && !eventToEdit) {
      setCategory(String(filteredCategories[0].id));
    }
  }, [filteredCategories, category, eventToEdit]);

  /* Apply a quick template */
  function applyTemplate(t: EventTemplate) {
    setEventName(t.name);
    setEventType(t.type);
    setAmount(t.amount);
    
    // Find category ID by name match (e.g. "Utilities" or "Rent")
    const matchedCat = categoriesList.find(c => c.name.toLowerCase().includes(t.category.toLowerCase()));
    if (matchedCat) {
      setCategory(String(matchedCat.id));
    }
    
    // Find account ID by name match (e.g. "eSewa" or "Bank")
    const matchedAcc = accountsList.find(a => 
      a.name.toLowerCase().includes(t.account.toLowerCase()) || 
      a.type.toLowerCase().includes(t.account.toLowerCase())
    );
    if (matchedAcc) {
      setAccount(String(matchedAcc.id));
    }

    setReminder(t.reminder);
    setRepeat(t.repeat);
    setPriority(t.priority);
  }

  function resetForm() {
    setEventName("");
    setEventType("Bill");
    setAmount("");
    setCategory("");
    setAccount(accountsList.length > 0 ? String(accountsList[0].id) : "");
    setReminder("1 Day Before");
    setReminderOn(true);
    setRepeat("No Repeat");
    setPriority("medium");
    setDescription("");
    setAttachment(null);
    setExistingAttachmentUrl("");
  }

  async function handleSave(andAnother = false) {
    if (!eventName.trim() || !date) return;
    setIsLoading(true);
    setError(null);

    try {
      let attachmentUrl = existingAttachmentUrl;

      // Handle attachment file upload if any
      if (attachment) {
        const uploadRes = await storageApi.upload(attachment, "events");
        attachmentUrl = uploadRes.url;
      }

      const payload: Partial<CalendarEvent> = {
        name: eventName,
        type: eventType,
        date: date,
        time: time || undefined,
        amount: amount ? parseFloat(amount) : undefined,
        category_id: category ? parseInt(category) : undefined,
        account_id: account ? parseInt(account) : undefined,
        reminder: reminderOn ? reminder : undefined,
        repeat_event: repeat,
        priority: priority,
        description: description || undefined,
        attachment: attachmentUrl || undefined,
      };

      if (eventToEdit) {
        await eventsApi.update(eventToEdit.id, payload);
      } else {
        if (eventType === "Bill") {
          payload.is_paid = false;
        }
        await eventsApi.create(payload);
      }

      setIsSuccess(true);
      onSuccess?.();

      setTimeout(() => {
        setIsSuccess(false);
        onOpenChange(false);
        if (andAnother) {
          resetForm();
          setTimeout(() => onOpenChange(true), 150);
        }
      }, 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save event");
    } finally {
      setIsLoading(false);
    }
  }

  /* Formatted date for preview */
  const previewDate = date
    ? new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
        day: "2-digit", month: "short", year: "numeric",
      })
    : "—";

  const selectedCatObj = categoriesList.find(c => String(c.id) === category);
  const selectedAccObj = accountsList.find(a => String(a.id) === account);

  /* Priority badge colour */
  const priorityConfig: Record<string, { badge: string; ring: string }> = {
    low:    { badge: "bg-green-100 text-green-700", ring: "ring-green-400" },
    medium: { badge: "bg-amber-100 text-amber-700", ring: "ring-amber-400" },
    high:   { badge: "bg-red-100 text-red-600",     ring: "ring-red-400"   },
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="w-full max-w-3xl max-h-[94vh] overflow-y-auto p-0 gap-0 rounded-2xl bg-white">

        {/* ── Header ── */}
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-xl bg-indigo-50 flex items-center justify-center text-xl">
              📅
            </div>
            <DialogTitle className="text-lg font-bold">
              {eventToEdit ? "Edit Event" : "Add Event"}
            </DialogTitle>
          </div>
        </DialogHeader>

        {isSuccess ? (
          /* ── Success screen ── */
          <div className="flex flex-col items-center justify-center py-20 gap-3 animate-in fade-in zoom-in-95 duration-200">
            <CheckCircle className="size-16 text-green-500 animate-bounce" />
            <p className="text-sm font-bold">Event Saved!</p>
            <p className="text-xs text-muted-foreground">The event has been updated successfully.</p>
          </div>
        ) : (
          <div className="px-6 py-5 space-y-6">

            {/* ── Quick Templates (hide in edit mode) ── */}
            {!eventToEdit && (
              <div className="space-y-2">
                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                  ⚡ Quick Templates
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {TEMPLATES.map((t) => (
                    <button
                      key={t.label}
                      type="button"
                      onClick={() => applyTemplate(t)}
                      className={cn(
                        "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition-all duration-150 cursor-pointer",
                        eventName === t.name
                          ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                          : "border-border text-muted-foreground hover:bg-slate-50 hover:text-foreground hover:border-slate-300"
                      )}
                    >
                      <span>{t.emoji}</span>
                      <span>{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* ── Two-column form ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

              {/* LEFT ── */}
              <div className="space-y-4">

                {/* Event Name */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                    Event Name <span className="text-red-500">*</span>
                  </label>
                  <Input
                    required
                    placeholder="e.g. Electricity Bill"
                    value={eventName}
                    onChange={(e) => setEventName(e.target.value)}
                    className="h-9 text-xs"
                  />
                </div>

                {/* Event Type */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                    Event Type <span className="text-red-500">*</span>
                  </label>
                  <Select value={eventType} onValueChange={(val) => setEventType(val || "")}>
                    <SelectTrigger className="h-9 text-xs font-medium">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {EVENT_TYPES.map((t) => (
                        <SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Date & Time */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                      <Calendar className="size-3" /> Date <span className="text-red-500">*</span>
                    </label>
                    <Input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="h-9 text-xs font-semibold"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                      <Clock className="size-3" /> Time
                    </label>
                    <Input
                      type="time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="h-9 text-xs font-semibold"
                    />
                  </div>
                </div>

                {/* Amount */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                    Amount <span className="text-muted-foreground font-normal">(Optional)</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground">Rs.</span>
                    <Input
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0.00"
                      className="h-9 text-xs pl-9 font-bold"
                    />
                  </div>
                </div>

                {/* Category */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Category</label>
                  <Select value={category} onValueChange={(val) => setCategory(val || "")}>
                    <SelectTrigger className="h-9 text-xs font-medium">
                      <SelectValue placeholder="Select Category" />
                    </SelectTrigger>
                    <SelectContent>
                      {filteredCategories.map((c) => (
                        <SelectItem key={c.id} value={String(c.id)} className="text-xs">{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Related Account */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Related Account</label>
                  <Select value={account} onValueChange={(val) => setAccount(val || "")}>
                    <SelectTrigger className="h-9 text-xs font-medium">
                      <SelectValue placeholder="Select Account" />
                    </SelectTrigger>
                    <SelectContent>
                      {accountsList.map((a) => (
                        <SelectItem key={a.id} value={String(a.id)} className="text-xs">{a.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* RIGHT ── */}
              <div className="space-y-4">

                {/* Reminder */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Reminder</label>
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <input
                      type="checkbox"
                      id="reminder-on"
                      checked={reminderOn}
                      onChange={(e) => setReminderOn(e.target.checked)}
                      className="size-4 accent-indigo-600 cursor-pointer"
                    />
                    <label htmlFor="reminder-on" className="text-xs font-medium cursor-pointer flex-1">
                      Notify before event
                    </label>
                  </div>
                  {reminderOn && (
                    <Select value={reminder} onValueChange={(val) => setReminder(val || "")}>
                      <SelectTrigger className="h-9 text-xs font-medium">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {REMINDERS.map((r) => (
                          <SelectItem key={r} value={r} className="text-xs">{r}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>

                {/* Repeat */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Repeat Event</label>
                  <Select value={repeat} onValueChange={(val) => setRepeat(val || "")}>
                    <SelectTrigger className="h-9 text-xs font-medium">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {REPEATS.map((r) => (
                        <SelectItem key={r} value={r} className="text-xs">{r}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Priority */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Priority</label>
                  <div className="flex items-center gap-2">
                    {PRIORITIES.map((p) => (
                      <button
                        key={p.value}
                        type="button"
                        onClick={() => setPriority(p.value)}
                        className={cn(
                          "flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg border text-xs font-semibold transition-all duration-150 cursor-pointer",
                          priority === p.value
                            ? `${priorityConfig[p.value].badge} ring-2 ${priorityConfig[p.value].ring} border-transparent`
                            : "border-border text-muted-foreground hover:bg-slate-50"
                        )}
                      >
                        {p.emoji} {p.label}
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
                    placeholder="e.g. Pay monthly electricity bill"
                    className="w-full h-16 rounded-lg border border-input bg-background p-2.5 text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-500 leading-normal resize-none"
                  />
                </div>

                {/* Attachment */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                    Attachment <span className="text-muted-foreground font-normal">(Optional)</span>
                  </label>
                  <div className="relative border-2 border-dashed border-slate-200 rounded-xl p-3 bg-slate-50/50 hover:bg-slate-50 flex items-center justify-center gap-2 text-center cursor-pointer transition-colors">
                    <input
                      type="file"
                      onChange={(e) => {
                        setAttachment(e.target.files?.[0] || null);
                        setExistingAttachmentUrl("");
                      }}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                      accept=".pdf,.jpg,.jpeg,.png,.webp"
                    />
                    {attachment ? (
                      <span className="text-xs font-bold text-indigo-600 truncate max-w-[200px]">
                        📎 {attachment.name}
                      </span>
                    ) : existingAttachmentUrl ? (
                      <span className="text-xs font-bold text-green-600 truncate max-w-[200px]">
                        📎 Existing file
                      </span>
                    ) : (
                      <>
                        <Upload className="size-4 text-indigo-400" />
                        <span className="text-[10px] font-semibold text-muted-foreground">
                          Upload Bill / Screenshot / PDF
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Event Preview Card */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Event Preview</label>
                  <div className="rounded-xl border border-indigo-100 bg-gradient-to-br from-indigo-50 to-slate-50 p-4 space-y-2">
                    <div className="flex items-center gap-2">
                      <CalendarClock className="size-4 text-indigo-500 shrink-0" />
                      <p className="text-sm font-bold text-foreground truncate">
                        {eventName.trim() || "Event Name"}
                      </p>
                    </div>
                    <div className="space-y-1 pl-6">
                      {[
                        { k: "Date",     v: `${previewDate} · ${time}` },
                        { k: "Amount",   v: amount ? `Rs. ${parseFloat(amount).toLocaleString("en-IN")}` : "—" },
                        { k: "Category", v: selectedCatObj ? selectedCatObj.name : "—" },
                        { k: "Account",  v: selectedAccObj ? selectedAccObj.name : "—" },
                        { k: "Reminder", v: reminderOn ? reminder : "Off" },
                        { k: "Repeat",   v: repeat },
                      ].map(({ k, v }) => (
                        <div key={k} className="flex items-center gap-2 text-[11px]">
                          <span className="text-muted-foreground w-16 shrink-0">{k}:</span>
                          <span className="font-semibold text-foreground">{v}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <p className="text-xs text-red-500 font-semibold text-center">
                ⚠ {error}
              </p>
            )}
          </div>
        )}

        {/* ── Footer ── */}
        {!isSuccess && (
          <DialogFooter className="px-6 py-4 border-t border-border flex flex-col sm:flex-row gap-2">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
              className="text-xs h-9 cursor-pointer"
            >
              <X className="size-3.5 mr-1.5" /> Cancel
            </Button>
            <div className="flex gap-2 ml-auto">
              {!eventToEdit && (
                <Button
                  variant="outline"
                  onClick={() => handleSave(true)}
                  disabled={!eventName.trim() || isLoading}
                  className="text-xs h-9 border-indigo-200 text-indigo-700 hover:bg-indigo-50 cursor-pointer"
                >
                  Save &amp; Add Another
                </Button>
              )}
              <Button
                onClick={() => handleSave(false)}
                disabled={!eventName.trim() || isLoading}
                className="text-xs h-9 bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer"
              >
                {isLoading ? "Saving..." : (
                  <>
                    <Plus className="size-3.5 mr-1" />
                    {eventToEdit ? "Save Changes" : "Create Event"}
                  </>
                )}
              </Button>
            </div>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
