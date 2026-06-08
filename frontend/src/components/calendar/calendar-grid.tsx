"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { CalendarEvent } from "@/lib/api";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const EVENT_STYLES: Record<string, { bg: string; text: string; dot: string }> = {
  Income: { bg: "bg-green-50/80 border-green-100", text: "text-green-700", dot: "bg-green-500" },
  Expense: { bg: "bg-rose-50/80 border-rose-100", text: "text-rose-700", dot: "bg-rose-500" },
  Bill: { bg: "bg-purple-50/80 border-purple-100", text: "text-purple-700", dot: "bg-purple-500" },
  "Saving/Investment": { bg: "bg-blue-50/80 border-blue-100", text: "text-blue-700", dot: "bg-blue-500" },
  Other: { bg: "bg-amber-50/80 border-amber-100", text: "text-amber-700", dot: "bg-amber-500" },
};

export function getEventStyleKey(type: string): string {
  const t = type.toLowerCase();
  if (t === "income") return "Income";
  if (t === "expense") return "Expense";
  if (t === "bill") return "Bill";
  if (t === "savings" || t === "goal reminder" || t === "investment" || t === "saving/investment") return "Saving/Investment";
  return "Other";
}

interface CalendarGridProps {
  currentDate: Date;
  setCurrentDate: (date: Date) => void;
  events: CalendarEvent[];
  onAddEvent: (dateStr?: string) => void;
  onEditEvent: (event: CalendarEvent) => void;
}

interface CalendarCell {
  dateStr: string;
  dayNum: number;
  isCurrentMonth: boolean;
  events: CalendarEvent[];
}

export function CalendarGrid({
  currentDate,
  setCurrentDate,
  events,
  onAddEvent,
  onEditEvent,
}: CalendarGridProps) {
  const [view, setView] = useState<"Month" | "Week" | "List">("Month");

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Helper to safely format YYYY-MM-DD timezone-proof
  const formatDateStr = (y: number, m: number, d: number) => {
    const mm = String(m + 1).padStart(2, "0");
    const dd = String(d).padStart(2, "0");
    return `${y}-${mm}-${dd}`;
  };

  // Get total days in month
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  // Get first day of the month
  const firstDayOfMonth = new Date(year, month, 1);
  const firstDayOfWeek = firstDayOfMonth.getDay();
  // Get days in previous month
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const cells: CalendarCell[] = [];

  // Previous month padding
  const prevMonthDate = new Date(year, month - 1, 1);
  const prevYear = prevMonthDate.getFullYear();
  const prevMonth = prevMonthDate.getMonth();
  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    const dayNum = daysInPrevMonth - i;
    const dateStr = formatDateStr(prevYear, prevMonth, dayNum);
    cells.push({
      dateStr,
      dayNum,
      isCurrentMonth: false,
      events: events.filter((e) => e.date === dateStr),
    });
  }

  // Current month
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = formatDateStr(year, month, d);
    cells.push({
      dateStr,
      dayNum: d,
      isCurrentMonth: true,
      events: events.filter((e) => e.date === dateStr),
    });
  }

  // Next month padding to fill 42 cells (6 rows of 7 days)
  const nextMonthDate = new Date(year, month + 1, 1);
  const nextYear = nextMonthDate.getFullYear();
  const nextMonth = nextMonthDate.getMonth();
  const remainingCells = 42 - cells.length;
  for (let d = 1; d <= remainingCells; d++) {
    const dateStr = formatDateStr(nextYear, nextMonth, d);
    cells.push({
      dateStr,
      dayNum: d,
      isCurrentMonth: false,
      events: events.filter((e) => e.date === dateStr),
    });
  }

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  return (
    <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden flex flex-col p-4 space-y-4">
      {/* Month selection bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Navigation */}
        <div className="flex items-center gap-2">
          <div className="flex items-center border border-border rounded-lg overflow-hidden shrink-0">
            <Button
              variant="ghost"
              size="icon"
              onClick={handlePrevMonth}
              className="size-8 rounded-none border-r border-border hover:bg-slate-50"
            >
              <ChevronLeft className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleNextMonth}
              className="size-8 rounded-none hover:bg-slate-50"
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleToday}
            className="h-8 text-xs font-semibold px-3"
          >
            Today
          </Button>
        </div>

        {/* Current Month */}
        <h2 className="text-base font-bold text-foreground">
          {currentDate.toLocaleString("en-IN", { month: "long", year: "numeric" })}
        </h2>

        {/* View Switcher */}
        <div className="flex items-center border border-border rounded-lg p-0.5 bg-slate-50/50 shrink-0">
          {(["Month", "Week", "List"] as const).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={cn(
                "text-[11px] font-semibold px-3 py-1 rounded-md transition-all duration-150",
                view === v
                  ? "bg-white text-indigo-600 shadow-sm border border-slate-100 font-bold"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="flex-1 min-w-0">
        {/* Weekday Names */}
        <div className="grid grid-cols-7 border-b border-border pb-1">
          {WEEKDAYS.map((day) => (
            <div key={day} className="text-center text-[10px] md:text-xs font-semibold text-muted-foreground py-1">
              {day}
            </div>
          ))}
        </div>

        {/* Grid Cells */}
        <div className="grid grid-cols-7 border-l border-t border-border">
          {cells.map((cell, idx) => {
            const hasHighPriorityEvent = cell.events.some((e) => e.priority === "high");

            return (
              <div
                key={idx}
                className={cn(
                  "min-h-[76px] md:min-h-[96px] p-1 border-r border-b border-border flex flex-col justify-between transition-colors group cursor-pointer",
                  cell.isCurrentMonth ? "bg-white hover:bg-slate-50/80" : "bg-slate-50/50 text-muted-foreground",
                  hasHighPriorityEvent ? "ring-2 ring-red-500 ring-inset bg-red-50/5 z-10" : ""
                )}
                onClick={() => onAddEvent(cell.dateStr)}
              >
                {/* Day Number + Add button */}
                <div className="flex justify-between items-center">
                  <span
                    className={cn(
                      "text-[10px] md:text-xs font-semibold px-1 rounded-md",
                      cell.isCurrentMonth ? "text-foreground" : "text-slate-400"
                    )}
                  >
                    {cell.dayNum}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onAddEvent(cell.dateStr);
                    }}
                    className="size-4 rounded flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-indigo-500 hover:bg-indigo-100"
                  >
                    <Plus className="size-3" />
                  </button>
                </div>

                {/* Events list */}
                <div className="mt-1 space-y-1">
                  {cell.events.map((ev) => {
                    const styleKey = getEventStyleKey(ev.type);
                    const style = EVENT_STYLES[styleKey] || EVENT_STYLES.Other;
                    return (
                      <div
                        key={ev.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditEvent(ev);
                        }}
                        className={cn(
                          "px-1.5 py-0.5 rounded text-[9px] md:text-[10px] font-bold border flex flex-col shadow-none hover:brightness-95 transition-all select-none",
                          style.bg,
                          style.text
                        )}
                      >
                        <span className="truncate leading-tight">{ev.name}</span>
                        {ev.amount !== undefined && ev.amount !== null && (
                          <span className="font-extrabold mt-0.5 leading-none">
                            ₹{Number(ev.amount).toLocaleString("en-IN")}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 pt-2 border-t border-border text-[10px] md:text-xs text-muted-foreground font-semibold">
        {Object.keys(EVENT_STYLES).map((type) => {
          const style = EVENT_STYLES[type];
          return (
            <div key={type} className="flex items-center gap-1.5">
              <span className={cn("size-2 rounded-full", style.dot)} />
              <span>{type === "Saving/Investment" ? "Saving / Investment" : type}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

