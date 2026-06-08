"use client";

import { useState, useEffect } from "react";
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
  CheckCircle,
  X,
  Plus,
  Tag,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { categories as categoriesApi } from "@/lib/api";

/* ------------------------------------------------------------------ */
/* Types / Constants                                                     */
/* ------------------------------------------------------------------ */

const CATEGORY_TYPES = [
  { label: "Expense", value: "expense" },
  { label: "Income", value: "income" },
  { label: "Savings/Deposit", value: "saving" },
  { label: "Credit/Debt", value: "credit" },
] as const;

const COLORS = [
  { label: "Purple",  value: "#7c3aed", ring: "ring-purple-500",  bg: "bg-purple-500" },
  { label: "Indigo",  value: "#4f46e5", ring: "ring-indigo-500",  bg: "bg-indigo-500" },
  { label: "Blue",    value: "#2563eb", ring: "ring-blue-500",    bg: "bg-blue-500" },
  { label: "Teal",    value: "#0d9488", ring: "ring-teal-500",    bg: "bg-teal-500" },
  { label: "Emerald", value: "#10b981", ring: "ring-emerald-500", bg: "bg-emerald-500" },
  { label: "Amber",   value: "#f59e0b", ring: "ring-amber-500",   bg: "bg-amber-500" },
  { label: "Orange",  value: "#ea580c", ring: "ring-orange-500",  bg: "bg-orange-500" },
  { label: "Rose",    value: "#f43f5e", ring: "ring-rose-500",    bg: "bg-rose-500" },
  { label: "Pink",    value: "#db2777", ring: "ring-pink-500",    bg: "bg-pink-500" },
  { label: "Slate",   value: "#64748b", ring: "ring-slate-500",   bg: "bg-slate-500" },
];

const EMOJIS_BY_TYPE: Record<string, string[]> = {
  expense: ["🍔", "🚗", "💡", "💻", "🎓", "✈️", "🏥", "🛍️", "💸", "🎮", "🏠", "🍿", "👕", "🐶", "🎁", "🔥", "🚲", "☕", "🍕", "🛠️", "📚", "💈"],
  income: ["💰", "📈", "🪙", "💵", "🎁", "🤝", "🏦", "⚡", "🎉", "👑", "🏢", "🏆"],
  saving: ["🐖", "💰", "🏦", "📈", "🪙", "🛡️", "🔑", "💎", "🔒"],
  credit: ["💳", "🤝", "💵", "💸", "⚖️", "📝", "🏦", "⏳"]
};

const DEFAULT_EMOJI: Record<string, string> = {
  expense: "💸",
  income: "💰",
  saving: "🐖",
  credit: "💳",
};

/* ------------------------------------------------------------------ */
/* Props                                                                 */
/* ------------------------------------------------------------------ */

interface AddCategoryDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
  defaultType?: string;
}

/* ------------------------------------------------------------------ */
/* Component                                                             */
/* ------------------------------------------------------------------ */

export function AddCategoryDialog({ isOpen, onOpenChange, onSuccess, defaultType = "expense" }: AddCategoryDialogProps) {
  // Normalize defaultType to match our supported values
  let initialType = defaultType?.toLowerCase() || "expense";
  if (initialType === "transfer") initialType = "saving";
  if (!["expense", "income", "saving", "credit"].includes(initialType)) {
    initialType = "expense";
  }

  const [categoryType, setCategoryType] = useState(initialType);
  const [categoryName, setCategoryName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState(COLORS[0].value);
  const [icon, setIcon] = useState(DEFAULT_EMOJI[initialType]);
  
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sync state if dialog opens or defaultType changes
  useEffect(() => {
    if (isOpen) {
      let activeType = defaultType?.toLowerCase() || "expense";
      if (activeType === "transfer") activeType = "saving";
      if (!["expense", "income", "saving", "credit"].includes(activeType)) {
        activeType = "expense";
      }
      setCategoryType(activeType);
      setCategoryName("");
      setDescription("");
      setColor(COLORS[0].value);
      setIcon(DEFAULT_EMOJI[activeType]);
      setError(null);
      setIsSuccess(false);
    }
  }, [isOpen, defaultType]);

  // Adjust icon if user changes type
  const handleTypeChange = (type: string) => {
    setCategoryType(type);
    setIcon(DEFAULT_EMOJI[type] || "📁");
  };

  const currentEmojis = EMOJIS_BY_TYPE[categoryType] || ["📁"];
  const previewName = categoryName.trim() || "Category Name";

  async function handleSave(andAnother = false) {
    if (!categoryName.trim()) return;
    setIsLoading(true);
    setError(null);

    const payload = {
      name: categoryName,
      type: categoryType,
      color,
      icon,
      description: description.trim() || undefined,
    };

    try {
      await categoriesApi.create(payload);
      setIsSuccess(true);
      onSuccess?.();

      setTimeout(() => {
        setIsSuccess(false);
        onOpenChange(false);
        if (andAnother) {
          // Reset form and reopen
          setCategoryName("");
          setDescription("");
          setColor(COLORS[0].value);
          setIcon(DEFAULT_EMOJI[categoryType]);
          setTimeout(() => onOpenChange(true), 150);
        }
      }, 1200);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create category");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="w-full max-w-2xl max-h-[92vh] overflow-y-auto p-0 gap-0 rounded-2xl bg-white">
        {/* Header */}
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-xl bg-indigo-50 flex items-center justify-center">
              <Plus className="size-5 text-indigo-600" />
            </div>
            <DialogTitle className="text-lg font-bold">Add New Category</DialogTitle>
          </div>
        </DialogHeader>

        {isSuccess ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 animate-in fade-in zoom-in-95 duration-200">
            <CheckCircle className="size-16 text-green-500 animate-bounce" />
            <p className="text-sm font-bold">Category Created Successfully!</p>
            <p className="text-xs text-muted-foreground">The category is now available for transactions.</p>
          </div>
        ) : (
          <div className="px-6 py-5 grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Left Column */}
            <div className="space-y-4">
              {/* Category Type */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                  Category Type <span className="text-red-500">*</span>
                </label>
                <Select value={categoryType} onValueChange={(val) => handleTypeChange(val || "expense")}>
                  <SelectTrigger className="h-9 text-xs font-medium bg-white border border-border">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-white">
                    {CATEGORY_TYPES.map((t) => (
                      <SelectItem key={t.value} value={t.value} className="text-xs">
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Category Name */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                  Category Name <span className="text-red-500">*</span>
                </label>
                <Input
                  required
                  placeholder="e.g. Groceries, Fuel, Dividends"
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  className="h-9 text-xs bg-white border border-border"
                />
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                  Description <span className="text-muted-foreground font-normal">(Optional)</span>
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Monthly household grocery shopping"
                  className="w-full h-24 rounded-lg border border-border bg-white p-2.5 text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-500 leading-normal resize-none"
                />
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-4">
              {/* Color Picker */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                  Category Color
                </label>
                <div className="flex items-center gap-2 flex-wrap">
                  {COLORS.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      title={c.label}
                      onClick={() => setColor(c.value)}
                      className={cn(
                        "size-7 rounded-full transition-all duration-150 ring-2 ring-offset-2",
                        c.bg,
                        color === c.value ? c.ring : "ring-transparent"
                      )}
                    />
                  ))}
                </div>
              </div>

              {/* Icon Picker (Emoji grid) */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                  Select Icon
                </label>
                <div className="grid grid-cols-6 gap-2 p-2 rounded-lg border border-border bg-slate-50/50 max-h-36 overflow-y-auto">
                  {currentEmojis.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setIcon(emoji)}
                      className={cn(
                        "size-9 flex items-center justify-center text-lg rounded-md transition-all duration-150 hover:bg-white border border-transparent",
                        icon === emoji ? "bg-white border-indigo-200 shadow-sm" : ""
                      )}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              {/* Preview Badge / Pill */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                  Preview Badge
                </label>
                <div className="p-4 rounded-xl border border-border bg-slate-50 flex items-center justify-center">
                  <div
                    className="flex items-center gap-2 px-3 py-1.5 rounded-full text-white font-semibold text-xs shadow-sm"
                    style={{ backgroundColor: color }}
                  >
                    <span className="text-sm">{icon}</span>
                    <span className="capitalize">{previewName}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        {!isSuccess && (
          <DialogFooter className="px-6 py-4 border-t border-border flex flex-col sm:flex-row gap-2">
            <div className="flex flex-col gap-1 w-full sm:w-auto text-left justify-center">
              {error && (
                <p className="text-[11px] text-red-500 font-semibold mb-2">
                  ⚠ {error}
                </p>
              )}
              <Button
                variant="outline"
                type="button"
                onClick={() => onOpenChange(false)}
                className="text-xs h-9 cursor-pointer"
                disabled={isLoading}
              >
                <X className="size-3.5 mr-1.5" /> Cancel
              </Button>
            </div>
            <div className="flex gap-2 ml-auto items-center">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleSave(true)}
                disabled={!categoryName.trim() || isLoading}
                className="text-xs h-9 border-indigo-200 text-indigo-700 hover:bg-indigo-50 cursor-pointer"
              >
                Save &amp; Add Another
              </Button>
              <Button
                type="button"
                onClick={() => handleSave(false)}
                disabled={!categoryName.trim() || isLoading}
                className="text-xs h-9 bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer"
              >
                {isLoading ? "Saving..." : "Create Category"}
              </Button>
            </div>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
