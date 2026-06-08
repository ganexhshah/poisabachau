"use client";

import { useState, useEffect } from "react";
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
  ArrowLeftRight,
  CheckCircle,
  Calendar,
  Clock,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Account, accounts as accountsApi } from "@/lib/api";
import { getAccountIcon, getAccountColorStyles } from "./account-balance-header";

interface TransferMoneySheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  accounts: Account[];
  defaultFrom?: string;
  defaultTo?: string;
  onSuccess?: () => void;
}

export function TransferMoneySheet({
  isOpen,
  onOpenChange,
  accounts,
  defaultFrom = "",
  defaultTo   = "",
  onSuccess,
}: TransferMoneySheetProps) {
  const [from,        setFrom]        = useState(defaultFrom);
  const [to,          setTo]          = useState(defaultTo);
  const [amount,      setAmount]      = useState("");
  const [note,        setNote]        = useState("");
  const [date,        setDate]        = useState("");
  const [time,        setTime]        = useState("");
  const [isSuccess,   setIsSuccess]   = useState(false);
  const [isLoading,   setIsLoading]   = useState(false);
  const [error,       setError]       = useState<string | null>(null);

  useEffect(() => {
    if (isOpen && accounts.length > 0) {
      const firstAccId = String(accounts[0]?.id || "");
      const secondAccId = String(accounts[1]?.id || accounts[0]?.id || "");
      
      const matchedFrom = accounts.find(a => String(a.id) === defaultFrom) ? defaultFrom : firstAccId;
      const matchedTo = accounts.find(a => String(a.id) === defaultTo) ? defaultTo : secondAccId;
      
      setFrom(matchedFrom);
      if (matchedFrom === matchedTo && accounts.length > 1) {
        setTo(String(accounts.find(a => String(a.id) !== matchedFrom)?.id || ""));
      } else {
        setTo(matchedTo);
      }
      
      const now = new Date();
      setDate(now.toISOString().split("T")[0]);
      setTime(now.toTimeString().slice(0, 5));
      setAmount("");
      setNote("");
      setIsSuccess(false);
      setError(null);
    }
  }, [isOpen, defaultFrom, defaultTo, accounts]);

  /* Swap from ↔ to */
  function handleSwap() {
    setFrom(to);
    setTo(from);
  }

  async function handleTransfer(e: React.FormEvent) {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0 || !from || !to) return;
    setIsLoading(true);
    setError(null);
    try {
      await accountsApi.transfer(Number(from), Number(to), parseFloat(amount), note);
      setIsSuccess(true);
      onSuccess?.();
      setTimeout(() => {
        onOpenChange(false);
        setIsSuccess(false);
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Transfer failed");
    } finally {
      setIsLoading(false);
    }
  }

  const fromAcc = accounts.find((a) => String(a.id) === from);
  const toAcc   = accounts.find((a) => String(a.id) === to);

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto h-full flex flex-col p-6 bg-white">
        <SheetHeader className="pb-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="size-9 rounded-xl bg-indigo-50 flex items-center justify-center">
              <ArrowLeftRight className="size-5 text-indigo-600" />
            </div>
            <div>
              <SheetTitle className="text-base font-bold">Transfer Money</SheetTitle>
              <SheetDescription className="text-xs text-muted-foreground">
                Move money between your accounts instantly.
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        {isSuccess ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 animate-in fade-in zoom-in-95 duration-200">
            <CheckCircle className="size-16 text-green-500 animate-bounce" />
            <p className="text-sm font-bold">Transfer Successful!</p>
            <p className="text-xs text-muted-foreground">
              Rs. {parseFloat(amount).toLocaleString("en-IN")} moved from{" "}
              {fromAcc?.name} → {toAcc?.name}
            </p>
          </div>
        ) : (
          <form onSubmit={handleTransfer} className="flex-1 space-y-4 py-4">

            {/* ── Visual Flow: From → To ── */}
            <div className="p-4 rounded-xl bg-gradient-to-br from-indigo-50 to-slate-50 border border-indigo-100 space-y-3">
              <p className="text-[9px] font-bold text-indigo-600 uppercase tracking-widest">Transfer Route</p>

              <div className="flex items-center gap-2">
                {/* From */}
                <div className="flex-1 space-y-1">
                  <label className="text-[10px] font-bold text-muted-foreground">From</label>
                  <Select
                    value={from}
                    onValueChange={(v) => {
                      const val = v || "";
                      if (val === to) setTo(from);
                      setFrom(val);
                    }}
                  >
                    <SelectTrigger className="h-9 text-xs font-medium bg-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {accounts.map((acc) => (
                        <SelectItem
                          key={acc.id}
                          value={String(acc.id)}
                          disabled={String(acc.id) === to}
                          className="text-xs"
                        >
                          {acc.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Swap button */}
                <button
                  type="button"
                  onClick={handleSwap}
                  className="mt-5 size-9 rounded-xl bg-white border border-indigo-200 flex items-center justify-center text-indigo-600 hover:bg-indigo-50 transition-colors cursor-pointer shrink-0 shadow-sm"
                  title="Swap accounts"
                >
                  <ArrowLeftRight className="size-4" />
                </button>

                {/* To */}
                <div className="flex-1 space-y-1">
                  <label className="text-[10px] font-bold text-muted-foreground">To</label>
                  <Select
                    value={to}
                    onValueChange={(v) => {
                      const val = v || "";
                      if (val === from) setFrom(to);
                      setTo(val);
                    }}
                  >
                    <SelectTrigger className="h-9 text-xs font-medium bg-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {accounts.map((acc) => (
                        <SelectItem
                          key={acc.id}
                          value={String(acc.id)}
                          disabled={String(acc.id) === from}
                          className="text-xs"
                        >
                          {acc.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Balance preview */}
              {fromAcc && toAcc && (
                <div className="flex items-center justify-between text-[10px] text-muted-foreground bg-white rounded-lg px-3 py-2 border border-border">
                  <span className="truncate max-w-[130px]">
                    <span className="font-semibold text-foreground">{fromAcc.name}</span>{" "}
                    · Rs. {Number(fromAcc.balance).toLocaleString("en-IN")}
                  </span>
                  <ArrowRight className="size-3 text-indigo-400 mx-2 shrink-0" />
                  <span className="truncate max-w-[130px]">
                    <span className="font-semibold text-foreground">{toAcc.name}</span>{" "}
                    · Rs. {Number(toAcc.balance).toLocaleString("en-IN")}
                  </span>
                </div>
              )}
            </div>

            {/* ── Amount ── */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                Amount (Required)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-muted-foreground">
                  Rs.
                </span>
                <Input
                  required
                  type="number"
                  min="0.01"
                  step="any"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="h-10 text-sm pl-10 font-bold"
                />
              </div>
              {fromAcc && amount && parseFloat(amount) > Number(fromAcc.balance) && (
                <p className="text-[10px] text-red-500 font-medium">
                  ⚠ Insufficient balance in {fromAcc.name}
                </p>
              )}
            </div>

            {/* ── Date & Time ── */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
                  Date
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
                  Time
                </label>
                <Input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="h-9 text-xs font-semibold"
                />
              </div>
            </div>

            {/* ── Note ── */}
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">
                Note (Optional)
              </label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="e.g. Monthly savings transfer, Mobile recharge top-up"
                className="w-full h-16 rounded-lg border border-input bg-background p-2.5 text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-indigo-500 leading-normal resize-none"
              />
            </div>

            {/* ── Quick Transfer Shortcuts ── */}
            {accounts.length >= 2 && (
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Quick Routes</label>
                <div className="grid grid-cols-1 gap-1.5">
                  <button
                    type="button"
                    onClick={() => { setFrom(String(accounts[0].id)); setTo(String(accounts[1].id)); }}
                    className={cn(
                      "flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium transition-all duration-150 text-left",
                      from === String(accounts[0].id) && to === String(accounts[1].id)
                        ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                        : "border-border text-muted-foreground hover:bg-slate-50"
                    )}
                  >
                    <ArrowLeftRight className="size-3 shrink-0 text-indigo-400" />
                    {accounts[0].name} → {accounts[1].name}
                  </button>
                  {accounts.length > 2 && (
                    <button
                      type="button"
                      onClick={() => { setFrom(String(accounts[1].id)); setTo(String(accounts[2].id)); }}
                      className={cn(
                        "flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium transition-all duration-150 text-left",
                        from === String(accounts[1].id) && to === String(accounts[2].id)
                          ? "border-indigo-300 bg-indigo-50 text-indigo-700"
                          : "border-border text-muted-foreground hover:bg-slate-50"
                      )}
                    >
                      <ArrowLeftRight className="size-3 shrink-0 text-indigo-400" />
                      {accounts[1].name} → {accounts[2].name}
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Error Message */}
            {error && (
              <p className="text-xs text-red-500 font-medium text-center">
                ⚠ {error}
              </p>
            )}

            {/* ── Submit ── */}
            <div className="pt-2">
              <Button
                type="submit"
                disabled={isLoading || !amount || parseFloat(amount) <= 0 || (!!fromAcc && parseFloat(amount) > Number(fromAcc.balance))}
                className="w-full h-10 text-xs bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-md cursor-pointer"
              >
                <ArrowLeftRight className="size-3.5 mr-1.5" />
                {isLoading ? "Processing..." : "Transfer Money"}
              </Button>
            </div>
          </form>
        )}
      </SheetContent>
    </Sheet>
  );
}
