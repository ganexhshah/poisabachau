"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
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
  TrendingUp,
  TrendingDown,
  PiggyBank,
  ArrowLeftRight,
  HandCoins,
  Upload,
  Calendar,
  Clock,
  CheckCircle,
  FileText,
  User,
  Phone,
  Percent,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  transactions as transactionsApi,
  accounts as accountsApi,
  categories as categoriesApi,
  goals as goalsApi,
  Account,
  Goal,
} from "@/lib/api";

export type TransactionType =
  | "Income"
  | "Expense"
  | "Savings"
  | "Transfer"
  | "Credit Given"
  | "Credit Taken";

interface AddTransactionSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  defaultType?: TransactionType;
  allowedTypes?: TransactionType[];
  onSuccess?: () => void;
}

const TYPES: { value: TransactionType; label: string; icon: React.ReactNode; color: string; bg: string }[] = [
  { value: "Income", label: "Income", icon: <TrendingUp className="size-3.5" />, color: "text-green-600", bg: "bg-green-50" },
  { value: "Expense", label: "Expense", icon: <TrendingDown className="size-3.5" />, color: "text-red-600", bg: "bg-red-50" },
  { value: "Savings", label: "Savings", icon: <PiggyBank className="size-3.5" />, color: "text-blue-600", bg: "bg-blue-50" },
  { value: "Transfer", label: "Transfer", icon: <ArrowLeftRight className="size-3.5" />, color: "text-indigo-600", bg: "bg-indigo-50" },
  { value: "Credit Given", label: "Credit Given", icon: <HandCoins className="size-3.5" />, color: "text-orange-600", bg: "bg-orange-50" },
  { value: "Credit Taken", label: "Credit Taken", icon: <HandCoins className="size-3.5" />, color: "text-purple-600", bg: "bg-purple-50" },
];

const TAGS = ["Office", "Personal", "Family", "Business"];

export function AddTransactionSheet({
  isOpen,
  onOpenChange,
  defaultType = "Expense",
  allowedTypes,
  onSuccess,
}: AddTransactionSheetProps) {
  const [type, setType] = useState<TransactionType>(defaultType);
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("INR");
  const [accountId, setAccountId] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [description, setDescription] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  
  const [accountsList, setAccountsList] = useState<Account[]>([]);
  const [categoriesList, setCategoriesList] = useState<any[]>([]);
  const [goalsList, setGoalsList] = useState<Goal[]>([]);
  
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Dynamic Fields States
  const [category, setCategory] = useState("");
  const [sourceName, setSourceName] = useState("");
  const [merchantName, setMerchantName] = useState("");
  const [savingsGoal, setSavingsGoal] = useState("");
  const [transferFrom, setTransferFrom] = useState("");
  const [transferTo, setTransferTo] = useState("");
  
  // Credit Fields
  const [personName, setPersonName] = useState("");
  const [phone, setPhone] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [interestRate, setInterestRate] = useState("");

  // Sync default type when sheet opens and load data
  useEffect(() => {
    if (isOpen) {
      if (allowedTypes && allowedTypes.length > 0) {
        if (allowedTypes.includes(defaultType)) {
          setType(defaultType);
        } else {
          setType(allowedTypes[0]);
        }
      } else {
        setType(defaultType);
      }
      setIsSuccess(false);
      setError(null);
      
      // Default to current date and time
      const now = new Date();
      setDate(now.toISOString().split("T")[0]);
      setTime(now.toTimeString().split(" ")[0].slice(0, 5));
      
      // Clear fields
      setAmount("");
      setDescription("");
      setSelectedTags([]);
      setCategory("");
      setSourceName("");
      setMerchantName("");
      setPersonName("");
      setPhone("");
      setDueDate("");
      setInterestRate("");
      setSavingsGoal("");

      // Fetch accounts
      accountsApi.list()
        .then(res => {
          setAccountsList(res);
          if (res.length > 0) {
            setAccountId(String(res[0].id));
            setTransferFrom(String(res[0].id));
            if (res.length > 1) {
              setTransferTo(String(res[1].id));
            } else {
              setTransferTo(String(res[0].id));
            }
          }
        })
        .catch(err => console.error("Failed to load accounts:", err));

      // Fetch categories
      categoriesApi.list()
        .then(res => setCategoriesList(res))
        .catch(err => console.error("Failed to load categories:", err));

      // Fetch goals
      goalsApi.list()
        .then(res => setGoalsList(res))
        .catch(err => console.error("Failed to load goals:", err));
    }
  }, [isOpen, defaultType, allowedTypes]);

  const handleTagToggle = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  // Filter categories by type
  const filteredCategories = useMemo(() => {
    return categoriesList.filter((c) => {
      if (type === "Income") return c.type === "income" || c.type === "both";
      if (type === "Expense") return c.type === "expense" || c.type === "both";
      return false;
    });
  }, [categoriesList, type]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) return;
    setIsLoading(true);
    setError(null);

    const numericAmount = parseFloat(amount);
    const apiDate = date;
    const apiTime = time;

    try {
      if (type === "Transfer") {
        if (!transferFrom || !transferTo || transferFrom === transferTo) {
          throw new Error("Please select two different accounts to transfer between.");
        }
        await accountsApi.transfer(
          Number(transferFrom),
          Number(transferTo),
          numericAmount,
          description || "Transfer"
        );
      } else if (type === "Savings" && savingsGoal) {
        // Link to goal deposit
        await goalsApi.deposit(Number(savingsGoal), numericAmount);
      } else {
        // Normal Transaction
        const payload: any = {
          account_id: Number(accountId),
          amount: numericAmount,
          type: type === "Income" ? "income" 
              : type === "Expense" ? "expense" 
              : type === "Savings" ? "saving"
              : type === "Credit Given" ? "credit_given"
              : "credit_taken",
          date: apiDate,
          time: apiTime,
          description: description || (type === "Credit Given" ? `Lent to ${personName}` : type === "Credit Taken" ? `Borrowed from ${personName}` : type),
        };

        if (category) {
          payload.category_id = Number(category);
        }

        await transactionsApi.create(payload);
      }

      setIsSuccess(true);
      onSuccess?.();
      setTimeout(() => {
        onOpenChange(false);
        setIsSuccess(false);
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to record transaction");
    } finally {
      setIsLoading(false);
    }
  }

  const activeAccount = accountsList.find(a => String(a.id) === accountId);

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto h-full flex flex-col p-6 bg-white">
        <SheetHeader className="pb-4 border-b border-border">
          <SheetTitle className="text-base font-bold text-foreground">Add Transaction</SheetTitle>
          <SheetDescription className="text-xs text-muted-foreground">
            Record a new entry in your PaisaTrack ledger.
          </SheetDescription>
        </SheetHeader>

        {isSuccess ? (
          <div className="flex-1 flex flex-col items-center justify-center space-y-3 animate-in fade-in zoom-in-95 duration-200">
            <CheckCircle className="size-16 text-green-500 animate-bounce" />
            <p className="text-sm font-bold text-foreground">Transaction Logged Successfully!</p>
            <p className="text-xs text-muted-foreground">Ledgers updated dynamically...</p>
          </div>
        ) : (
          <form onSubmit={handleSave} className="flex-1 space-y-4 py-4">
            {/* Transaction Type Segment Grid */}
            {(!allowedTypes || allowedTypes.length > 1) && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Transaction Type</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(allowedTypes ? TYPES.filter(t => allowedTypes.includes(t.value)) : TYPES).map((t) => {
                    const isActive = type === t.value;
                    return (
                      <button
                        key={t.value}
                        type="button"
                        onClick={() => setType(t.value)}
                        className={cn(
                          "flex flex-col items-center justify-center p-2 rounded-xl border text-[10px] font-bold gap-1 transition-all duration-150 outline-none cursor-pointer",
                          isActive
                            ? "bg-indigo-600 border-indigo-600 text-white shadow"
                            : "border-border text-muted-foreground hover:bg-slate-50"
                        )}
                      >
                        {t.icon}
                        <span>{t.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Amount & Currency Fields */}
            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2 space-y-1.5">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Amount (Required)</label>
                <div className="relative">
                  <Input
                    required
                    type="number"
                    min="0.01"
                    step="any"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="h-9 text-xs pl-3 font-bold"
                  />
                </div>
              </div>
              <div className="col-span-1 space-y-1.5">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Currency</label>
                <Select value={currency} onValueChange={(val) => setCurrency(val || "")}>
                  <SelectTrigger className="h-9 text-xs font-semibold">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="INR" className="text-xs">INR (₹)</SelectItem>
                    <SelectItem value="NPR" className="text-xs">NPR (Rs.)</SelectItem>
                    <SelectItem value="USD" className="text-xs">USD ($)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Dynamic Content rendering */}
            <div className="p-3 bg-slate-50/70 border border-slate-100 rounded-xl space-y-3.5">
              <p className="text-[9px] font-bold text-indigo-600 uppercase tracking-wider">
                {type} Details
              </p>

              {/* INCOME FIELDS */}
              {type === "Income" && (
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-muted-foreground">Income Category</label>
                    <Select value={category} onValueChange={(val) => setCategory(val || "")}>
                      <SelectTrigger className="h-8 text-xs font-medium bg-white">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {filteredCategories.map((c) => (
                          <SelectItem key={c.id} value={String(c.id)} className="text-xs">{c.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-muted-foreground">Deposit Account</label>
                    <Select value={accountId} onValueChange={(val) => setAccountId(val || "")}>
                      <SelectTrigger className="h-8 text-xs font-medium bg-white">
                        <SelectValue placeholder="Select account" />
                      </SelectTrigger>
                      <SelectContent>
                        {accountsList.map((acc) => (
                          <SelectItem key={acc.id} value={String(acc.id)} className="text-xs">{acc.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              {/* EXPENSE FIELDS */}
              {type === "Expense" && (
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-muted-foreground">Expense Category</label>
                    <Select value={category} onValueChange={(val) => setCategory(val || "")}>
                      <SelectTrigger className="h-8 text-xs font-medium bg-white">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {filteredCategories.map((c) => (
                          <SelectItem key={c.id} value={String(c.id)} className="text-xs">{c.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-muted-foreground">Withdraw Account</label>
                    <Select value={accountId} onValueChange={(val) => setAccountId(val || "")}>
                      <SelectTrigger className="h-8 text-xs font-medium bg-white">
                        <SelectValue placeholder="Select account" />
                      </SelectTrigger>
                      <SelectContent>
                        {accountsList.map((acc) => (
                          <SelectItem key={acc.id} value={String(acc.id)} className="text-xs">{acc.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              {/* SAVINGS FIELDS */}
              {type === "Savings" && (
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-muted-foreground">Target Savings Goal</label>
                    <Select value={savingsGoal} onValueChange={(val) => setSavingsGoal(val || "")}>
                      <SelectTrigger className="h-8 text-xs font-medium bg-white">
                        <SelectValue placeholder="Link a Goal" />
                      </SelectTrigger>
                      <SelectContent>
                        {goalsList.map((g) => (
                          <SelectItem key={g.id} value={String(g.id)} className="text-xs">
                            {g.name} (Saved: Rs. {Number(g.saved_amount).toLocaleString("en-IN")})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-muted-foreground">Withdraw From Account</label>
                    <Select value={accountId} onValueChange={(val) => setAccountId(val || "")}>
                      <SelectTrigger className="h-8 text-xs font-medium bg-white">
                        <SelectValue placeholder="Select account" />
                      </SelectTrigger>
                      <SelectContent>
                        {accountsList.map((acc) => (
                          <SelectItem key={acc.id} value={String(acc.id)} className="text-xs">{acc.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              {/* TRANSFER FIELDS */}
              {type === "Transfer" && (
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-muted-foreground">From Account</label>
                    <Select value={transferFrom} onValueChange={(val) => setTransferFrom(val || "")}>
                      <SelectTrigger className="h-8 text-xs font-medium bg-white">
                        <SelectValue placeholder="Select source account" />
                      </SelectTrigger>
                      <SelectContent>
                        {accountsList.map((acc) => (
                          <SelectItem key={acc.id} value={String(acc.id)} className="text-xs" disabled={String(acc.id) === transferTo}>{acc.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-muted-foreground">To Account</label>
                    <Select value={transferTo} onValueChange={(val) => setTransferTo(val || "")}>
                      <SelectTrigger className="h-8 text-xs font-medium bg-white">
                        <SelectValue placeholder="Select destination account" />
                      </SelectTrigger>
                      <SelectContent>
                        {accountsList.map((acc) => (
                          <SelectItem key={acc.id} value={String(acc.id)} className="text-xs" disabled={String(acc.id) === transferFrom}>{acc.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              {/* CREDIT GIVEN FIELDS */}
              {type === "Credit Given" && (
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-muted-foreground flex items-center gap-1">
                      <User className="size-3" /> Person Name
                    </label>
                    <Input
                      placeholder="e.g. Aman Kumar"
                      value={personName}
                      onChange={(e) => setPersonName(e.target.value)}
                      className="h-8 text-xs bg-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-muted-foreground flex items-center gap-1">
                      <Phone className="size-3" /> Phone Number
                    </label>
                    <Input
                      placeholder="e.g. +91 981234567"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="h-8 text-xs bg-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-muted-foreground">Withdraw Account</label>
                    <Select value={accountId} onValueChange={(val) => setAccountId(val || "")}>
                      <SelectTrigger className="h-8 text-xs font-medium bg-white">
                        <SelectValue placeholder="Select account" />
                      </SelectTrigger>
                      <SelectContent>
                        {accountsList.map((acc) => (
                          <SelectItem key={acc.id} value={String(acc.id)} className="text-xs">{acc.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              {/* CREDIT TAKEN FIELDS */}
              {type === "Credit Taken" && (
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-muted-foreground flex items-center gap-1">
                      <User className="size-3" /> Borrowed From
                    </label>
                    <Input
                      placeholder="e.g. Bank, Uncle"
                      value={personName}
                      onChange={(e) => setPersonName(e.target.value)}
                      className="h-8 text-xs bg-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-muted-foreground flex items-center gap-1">
                      <Phone className="size-3" /> Phone Number
                    </label>
                    <Input
                      placeholder="e.g. +91 981234567"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="h-8 text-xs bg-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-muted-foreground">Deposit Account</label>
                    <Select value={accountId} onValueChange={(val) => setAccountId(val || "")}>
                      <SelectTrigger className="h-8 text-xs font-medium bg-white">
                        <SelectValue placeholder="Select account" />
                      </SelectTrigger>
                      <SelectContent>
                        {accountsList.map((acc) => (
                          <SelectItem key={acc.id} value={String(acc.id)} className="text-xs">{acc.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}
            </div>

            {/* General Date & Time Fields */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                  <Calendar className="size-3 text-muted-foreground" /> Date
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
                  <Clock className="size-3 text-muted-foreground" /> Time
                </label>
                <Input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="h-9 text-xs font-semibold"
                />
              </div>
            </div>

            {/* General Description */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={
                  type === "Income"
                    ? "e.g. Website development payment"
                    : type === "Expense"
                    ? "e.g. Lunch with friends"
                    : "e.g. Transaction memo notes"
                }
                className="w-full h-16 rounded-lg border border-input bg-background p-2.5 text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-indigo-600 leading-normal resize-none"
              />
            </div>

            {/* Error Message */}
            {error && (
              <p className="text-xs text-red-500 font-medium text-center">
                ⚠ {error}
              </p>
            )}

            {/* Save Button */}
            <div className="pt-2">
              <Button
                type="submit"
                disabled={isLoading || !amount || parseFloat(amount) <= 0 || (type !== "Transfer" && activeAccount && parseFloat(amount) > Number(activeAccount.balance) && type !== "Income" && type !== "Credit Taken")}
                className="w-full h-10 text-xs bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-md cursor-pointer"
              >
                {isLoading ? "Saving..." : "Save Transaction"}
              </Button>
            </div>
          </form>
        )}
      </SheetContent>
    </Sheet>
  );
}
