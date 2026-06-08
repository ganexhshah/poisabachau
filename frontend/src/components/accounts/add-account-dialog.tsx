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
  Building2,
  Wallet,
  Smartphone,
  CreditCard,
  CheckCircle,
  X,
  Plus,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { accounts as accountsApi, Account } from "@/lib/api";

/* ------------------------------------------------------------------ */
/* Types / Constants                                                     */
/* ------------------------------------------------------------------ */

const ACCOUNT_TYPES = [
  "Cash",
  "Bank Account",
  "eSewa",
  "Khalti",
  "ConnectIPS",
  "Wallet",
  "Credit Card",
  "Other",
] as const;

const COLORS = [
  { label: "Green",  value: "#16a34a", ring: "ring-green-500",  bg: "bg-green-500" },
  { label: "Blue",   value: "#2563eb", ring: "ring-blue-500",   bg: "bg-blue-500" },
  { label: "Violet", value: "#7c3aed", ring: "ring-violet-500", bg: "bg-violet-500" },
  { label: "Orange", value: "#ea580c", ring: "ring-orange-500", bg: "bg-orange-500" },
  { label: "Red",    value: "#dc2626", ring: "ring-red-500",    bg: "bg-red-500" },
  { label: "Indigo", value: "#4f46e5", ring: "ring-indigo-500", bg: "bg-indigo-500" },
  { label: "Teal",   value: "#0d9488", ring: "ring-teal-500",   bg: "bg-teal-500" },
  { label: "Pink",   value: "#db2777", ring: "ring-pink-500",   bg: "bg-pink-500" },
];

const ICONS: { label: string; value: string; node: React.ReactNode }[] = [
  { label: "Bank",    value: "bank",    node: <Building2 className="size-4" /> },
  { label: "Cash",    value: "cash",    node: <Wallet className="size-4" /> },
  { label: "eSewa",   value: "esewa",   node: <Smartphone className="size-4" /> },
  { label: "Khalti",  value: "khalti",  node: <span className="font-bold text-xs">K</span> },
  { label: "Card",    value: "card",    node: <CreditCard className="size-4" /> },
  { label: "Wallet",  value: "wallet",  node: <Wallet className="size-4" /> },
];

const ICON_EMOJI: Record<string, string> = {
  bank: "🏦",
  cash: "💵",
  esewa: "📱",
  khalti: "💜",
  card: "💳",
  wallet: "👜",
};

/* ------------------------------------------------------------------ */
/* Props                                                                 */
/* ------------------------------------------------------------------ */

interface AddAccountDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  editingAccount?: Account | null;
  onSuccess?: () => void;
}

/* ------------------------------------------------------------------ */
/* Component                                                             */
/* ------------------------------------------------------------------ */

export function AddAccountDialog({ isOpen, onOpenChange, editingAccount = null, onSuccess }: AddAccountDialogProps) {
  const [accountType,  setAccountType]  = useState("Bank Account");
  const [accountName,  setAccountName]  = useState("");
  const [balance,      setBalance]      = useState("0.00");
  const [accountNo,    setAccountNo]    = useState("");
  const [holderName,   setHolderName]   = useState("");
  const [color,        setColor]        = useState(COLORS[1].value);
  const [icon,         setIcon]         = useState("bank");
  const [description,  setDescription]  = useState("");
  const [inReports,    setInReports]    = useState(true);
  const [openingDate,  setOpeningDate]  = useState(new Date().toISOString().split("T")[0]);
  const [isSuccess,    setIsSuccess]    = useState(false);
  const [isLoading,    setIsLoading]    = useState(false);
  const [error,        setError]        = useState<string | null>(null);

  useEffect(() => {
    if (editingAccount) {
      setAccountType(editingAccount.type);
      setAccountName(editingAccount.name);
      setBalance(String(editingAccount.balance));
      setAccountNo(editingAccount.account_number || "");
      setHolderName(editingAccount.holder_name || "");
      setColor(editingAccount.color || COLORS[1].value);
      setIcon(editingAccount.icon || "bank");
      setDescription(editingAccount.description || "");
      setInReports(editingAccount.include_in_reports ?? true);
      const openingDateRaw = editingAccount.opening_balance_date;
      if (openingDateRaw) {
        setOpeningDate(new Date(openingDateRaw).toISOString().split("T")[0]);
      } else {
        setOpeningDate(new Date().toISOString().split("T")[0]);
      }
    } else {
      resetForm();
    }
    setError(null);
    setIsSuccess(false);
  }, [editingAccount, isOpen]);

  const selectedColor = COLORS.find((c) => c.value === color) ?? COLORS[1];
  const previewName   = accountName.trim() || "Account Name";
  const previewBal    = parseFloat(balance || "0").toLocaleString("en-IN", {
    minimumFractionDigits: 2,
  });

  async function handleSave(andAnother = false) {
    if (!accountName.trim()) return;
    setIsLoading(true);
    setError(null);

    const payload = {
      type: accountType,
      name: accountName,
      balance: parseFloat(balance || "0"),
      account_number: accountNo,
      holder_name: holderName,
      color,
      icon,
      description,
      include_in_reports: inReports,
      opening_balance_date: openingDate
    };

    try {
      if (editingAccount) {
        await accountsApi.update(editingAccount.id, payload);
      } else {
        await accountsApi.create(payload);
      }
      setIsSuccess(true);
      onSuccess?.();

      setTimeout(() => {
        setIsSuccess(false);
        onOpenChange(false);
        if (andAnother && !editingAccount) {
          // reset form and reopen
          resetForm();
          setTimeout(() => onOpenChange(true), 150);
        }
      }, 1200);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save account");
    } finally {
      setIsLoading(false);
    }
  }

  function resetForm() {
    setAccountType("Bank Account");
    setAccountName("");
    setBalance("0.00");
    setAccountNo("");
    setHolderName("");
    setColor(COLORS[1].value);
    setIcon("bank");
    setDescription("");
    setInReports(true);
    setOpeningDate(new Date().toISOString().split("T")[0]);
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="w-full max-w-2xl max-h-[92vh] overflow-y-auto p-0 gap-0 rounded-2xl">
        {/* ── Header ── */}
        <DialogHeader className="px-6 pt-6 pb-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-xl bg-indigo-50 flex items-center justify-center">
              <Plus className="size-5 text-indigo-600" />
            </div>
            <DialogTitle className="text-lg font-bold">Add New Account</DialogTitle>
          </div>
        </DialogHeader>

        {isSuccess ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3 animate-in fade-in zoom-in-95 duration-200">
            <CheckCircle className="size-16 text-green-500 animate-bounce" />
            <p className="text-sm font-bold">Account Created Successfully!</p>
            <p className="text-xs text-muted-foreground">Your new account is ready to use.</p>
          </div>
        ) : (
          <div className="px-6 py-5 grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* ── Left Column ── */}
            <div className="space-y-4">

              {/* Account Type */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                  Account Type <span className="text-red-500">*</span>
                </label>
                <Select value={accountType} onValueChange={(val) => setAccountType(val || "")}>
                  <SelectTrigger className="h-9 text-xs font-medium">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {ACCOUNT_TYPES.map((t) => (
                      <SelectItem key={t} value={t} className="text-xs">{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Account Name */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                  Account Name <span className="text-red-500">*</span>
                </label>
                <Input
                  required
                  placeholder="e.g. Siddhartha Bank, eSewa Personal"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  className="h-9 text-xs"
                />
                <p className="text-[10px] text-muted-foreground">Cash in Hand · Siddhartha Bank · eSewa Personal</p>
              </div>

              {/* Current Balance */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                  Current Balance <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground">Rs.</span>
                  <Input
                    type="number"
                    value={balance}
                    onChange={(e) => setBalance(e.target.value)}
                    className="h-9 text-xs pl-9 font-bold"
                    placeholder="0.00"
                  />
                </div>
              </div>

              {/* Account Number */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                  Account Number <span className="text-muted-foreground font-normal">(Optional)</span>
                </label>
                <Input
                  placeholder="e.g. ****1234 or 9812345678"
                  value={accountNo}
                  onChange={(e) => setAccountNo(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>

              {/* Holder Name */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Holder Name</label>
                <Input
                  placeholder="e.g. Ganesh Shah"
                  value={holderName}
                  onChange={(e) => setHolderName(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>

              {/* Opening Date */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Opening Balance Date</label>
                <Input
                  type="date"
                  value={openingDate}
                  onChange={(e) => setOpeningDate(e.target.value)}
                  className="h-9 text-xs font-medium"
                />
              </div>
            </div>

            {/* ── Right Column ── */}
            <div className="space-y-4">

              {/* Color Picker */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Account Color</label>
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
                <p className="text-[10px] text-muted-foreground">Used for charts and cards.</p>
              </div>

              {/* Icon Picker */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Icon</label>
                <div className="grid grid-cols-3 gap-2">
                  {ICONS.map((ic) => (
                    <button
                      key={ic.value}
                      type="button"
                      onClick={() => setIcon(ic.value)}
                      className={cn(
                        "flex items-center gap-2 px-2 py-2 rounded-lg border text-xs font-medium transition-all duration-150",
                        icon === ic.value
                          ? "border-indigo-400 bg-indigo-50 text-indigo-700"
                          : "border-border text-muted-foreground hover:bg-slate-50"
                      )}
                    >
                      <span>{ICON_EMOJI[ic.value]}</span>
                      <span>{ic.label}</span>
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
                  placeholder="e.g. Personal savings account"
                  className="w-full h-16 rounded-lg border border-input bg-background p-2.5 text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-500 leading-normal resize-none"
                />
              </div>

              {/* Include in Reports Toggle */}
              <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100">
                <input
                  type="checkbox"
                  id="include-in-reports"
                  checked={inReports}
                  onChange={(e) => setInReports(e.target.checked)}
                  className="size-4 accent-indigo-600 cursor-pointer"
                />
                <label htmlFor="include-in-reports" className="text-xs font-medium cursor-pointer">
                  Include this account in reports
                </label>
              </div>

              {/* Preview Card */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Preview Card</label>
                <div
                  className="rounded-xl p-4 text-white shadow-lg relative overflow-hidden"
                  style={{ background: `linear-gradient(135deg, ${color}dd, ${color})` }}
                >
                  {/* Decorative circles */}
                  <div className="absolute -top-4 -right-4 size-20 rounded-full bg-white/10" />
                  <div className="absolute -bottom-6 -right-2 size-16 rounded-full bg-white/10" />

                  <div className="flex items-center gap-2 mb-3 relative">
                    <div className="size-8 rounded-lg bg-white/20 flex items-center justify-center text-base">
                      {ICON_EMOJI[icon]}
                    </div>
                    <div>
                      <p className="text-xs font-bold leading-tight">{previewName}</p>
                      <p className="text-[10px] opacity-75">{accountType}</p>
                    </div>
                  </div>
                  <p className="text-[10px] opacity-75 relative">Balance</p>
                  <p className="text-xl font-bold tracking-tight relative">Rs. {previewBal}</p>
                  {holderName && (
                    <p className="text-[10px] opacity-75 mt-1 relative">{holderName}</p>
                  )}
                </div>
              </div>
            </div>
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
              {!editingAccount && (
                <Button
                  variant="outline"
                  onClick={() => handleSave(true)}
                  disabled={!accountName.trim() || isLoading}
                  className="text-xs h-9 border-indigo-200 text-indigo-700 hover:bg-indigo-50 cursor-pointer"
                >
                  Save &amp; Add Another
                </Button>
              )}
              <Button
                onClick={() => handleSave(false)}
                disabled={!accountName.trim() || isLoading}
                className="text-xs h-9 bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer"
              >
                {isLoading ? "Saving..." : editingAccount ? "Update Account" : "Create Account"}
              </Button>
            </div>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
