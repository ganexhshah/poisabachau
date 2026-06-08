"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Pencil, Trash2, ArrowRight, CalendarDays } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { CalendarEvent } from "@/lib/api";

interface CalendarEventsTableProps {
  events: CalendarEvent[];
  onEditEvent: (event: CalendarEvent) => void;
  onDeleteEvent: (id: number) => void;
}

const TYPE_STYLES: Record<string, string> = {
  Bill: "bg-purple-50 text-purple-600",
  "Saving/Investment": "bg-blue-50 text-blue-600",
  Income: "bg-emerald-50 text-emerald-600",
  Expense: "bg-rose-50 text-rose-600",
  Other: "bg-slate-50 text-slate-600",
};

export function getEventStyleKey(type: string): string {
  const t = type.toLowerCase();
  if (t === "income") return "Income";
  if (t === "expense") return "Expense";
  if (t === "bill") return "Bill";
  if (t === "savings" || t === "goal reminder" || t === "investment" || t === "saving/investment") return "Saving/Investment";
  return "Other";
}

export function CalendarEventsTable({
  events,
  onEditEvent,
  onDeleteEvent,
}: CalendarEventsTableProps) {
  const formatEventDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr + "T00:00:00");
      const dateFormatted = d.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
      const dayOfWeek = d.toLocaleDateString("en-IN", { weekday: "short" });
      return { dateFormatted, dayOfWeek };
    } catch {
      return { dateFormatted: dateStr, dayOfWeek: "" };
    }
  };

  return (
    <Card className="shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-semibold">All Events</CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50/70">
                <TableHead className="text-xs font-semibold">Date</TableHead>
                <TableHead className="text-xs font-semibold">Event</TableHead>
                <TableHead className="text-xs font-semibold">Type</TableHead>
                <TableHead className="text-xs font-semibold">Category</TableHead>
                <TableHead className="text-xs font-semibold">Amount</TableHead>
                <TableHead className="text-xs font-semibold text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {events.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center text-xs text-muted-foreground">
                    <div className="flex flex-col items-center justify-center gap-1.5 py-4">
                      <CalendarDays className="size-5 text-slate-300" />
                      <span>No events found for this period</span>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                events.map((ev) => {
                  const styleKey = getEventStyleKey(ev.type);
                  const badgeStyle = TYPE_STYLES[styleKey] || TYPE_STYLES.Other;
                  const { dateFormatted, dayOfWeek } = formatEventDate(ev.date);

                  return (
                    <TableRow key={ev.id} className="hover:bg-slate-50/60 transition-colors">
                      <TableCell className="text-xs font-medium text-foreground whitespace-nowrap">
                        {dateFormatted} {dayOfWeek && <span className="text-muted-foreground text-[10px]">({dayOfWeek})</span>}
                      </TableCell>
                      <TableCell className="text-xs font-bold text-foreground max-w-[150px] truncate">
                        {ev.name}
                      </TableCell>
                      <TableCell>
                        <Badge className={cn("text-[10px] font-semibold px-2 py-0.5 rounded-md border-0 shadow-none whitespace-nowrap", badgeStyle)}>
                          {styleKey === "Saving/Investment" ? "Saving/Investment" : styleKey}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                        {ev.category?.name || "Uncategorized"}
                      </TableCell>
                      <TableCell className="text-xs font-bold text-foreground">
                        {ev.amount !== undefined && ev.amount !== null ? `₹${Number(ev.amount).toLocaleString("en-IN")}` : "—"}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onEditEvent(ev)}
                            className="size-7 text-muted-foreground hover:text-indigo-600 hover:bg-indigo-50"
                          >
                            <Pencil className="size-3.5" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => onDeleteEvent(ev.id)}
                            className="size-7 text-muted-foreground hover:text-red-500 hover:bg-red-50"
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
        <div className="flex justify-start mt-4">
          <Link
            href="/dashboard"
            className="text-xs text-indigo-600 font-semibold flex items-center gap-1 hover:underline"
          >
            View dashboard overview
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

