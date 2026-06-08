"use client";

import { useEffect, useState, useCallback } from "react";
import { CalendarDays, ChevronDown, ChevronRight, Plus, Loader2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";
import { CalendarGrid } from "@/components/calendar/calendar-grid";
import { CalendarEventsTable } from "@/components/calendar/calendar-events-table";
import {
  CalendarMonthlyOverview,
  CalendarTopCategoriesChart,
  CalendarUpcomingEvents,
  CalendarQuickActions,
} from "@/components/calendar/calendar-summary-widgets";
import { AddEventDialog } from "@/components/calendar/add-event-dialog";
import { events as eventsApi, CalendarEvent } from "@/lib/api";

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState<Date>(() => new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [eventToEdit, setEventToEdit] = useState<CalendarEvent | null>(null);
  const [defaultDate, setDefaultDate] = useState<string>("");

  const fetchEvents = useCallback(async () => {
    setIsLoading(true);
    try {
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth();

      // Get first day of the month and its day of the week
      const firstDayOfMonth = new Date(year, month, 1);
      const firstDayOfWeek = firstDayOfMonth.getDay();

      // We start fetching from the beginning of the previous month's padding cells
      const startCellDate = new Date(year, month, 1 - firstDayOfWeek);
      // We display 42 cells total, so fetch up to the last cell
      const endCellDate = new Date(year, month, 42 - firstDayOfWeek);

      const startStr = `${startCellDate.getFullYear()}-${String(startCellDate.getMonth() + 1).padStart(2, "0")}-${String(startCellDate.getDate()).padStart(2, "0")}`;
      const endStr = `${endCellDate.getFullYear()}-${String(endCellDate.getMonth() + 1).padStart(2, "0")}-${String(endCellDate.getDate()).padStart(2, "0")}`;

      const data = await eventsApi.list(`start_date=${startStr}&end_date=${endStr}`);
      setEvents(data);
    } catch (err) {
      console.error("Error fetching events:", err);
    } finally {
      setIsLoading(false);
    }
  }, [currentDate]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const handleAddOpen = (dateStr?: string) => {
    setEventToEdit(null);
    setDefaultDate(dateStr || "");
    setIsAddOpen(true);
  };

  const handleEditOpen = (event: CalendarEvent) => {
    setEventToEdit(event);
    setDefaultDate(event.date);
    setIsAddOpen(true);
  };

  const handleDeleteEvent = async (id: number) => {
    if (confirm("Are you sure you want to delete this event?")) {
      try {
        await eventsApi.delete(id);
        fetchEvents();
      } catch (err) {
        console.error("Failed to delete event:", err);
        alert("Failed to delete event");
      }
    }
  };

  const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  const options = { month: "short", day: "numeric" } as const;
  const dateRangeLabel = `${startOfMonth.toLocaleDateString("en-IN", options)} – ${endOfMonth.toLocaleDateString("en-IN", options)}, ${currentDate.getFullYear()}`;

  const selectPreset = (type: "this-month" | "last-month" | "this-year") => {
    const now = new Date();
    if (type === "this-month") {
      setCurrentDate(now);
    } else if (type === "last-month") {
      setCurrentDate(new Date(now.getFullYear(), now.getMonth() - 1, 1));
    } else if (type === "this-year") {
      setCurrentDate(new Date(now.getFullYear(), 0, 1));
    }
  };

  return (
    <>
      {/* ── Custom header ── */}
      <header className="flex items-center justify-between px-4 md:px-6 py-3 md:py-4 bg-white border-b border-border shrink-0 gap-3 flex-wrap animate-in fade-in duration-200">
        <div>
          <h1 className="text-xl md:text-2xl font-bold tracking-tight">Calendar</h1>
          <nav className="flex items-center gap-1 mt-0.5">
            <Link href="/dashboard" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
              Dashboard
            </Link>
            <ChevronRight className="size-3 text-muted-foreground" />
            <span className="text-xs text-foreground font-medium">Calendar</span>
          </nav>
        </div>

        <div className="flex items-center gap-2 md:gap-3">
          {/* Date picker */}
          <DropdownMenu>
            <DropdownMenuTrigger className="hidden sm:flex items-center gap-2 text-sm font-medium border border-input rounded-md px-3 py-2 bg-background hover:bg-accent cursor-pointer select-none outline-none">
              <CalendarDays className="size-4 text-muted-foreground" />
              <span className="hidden md:inline">{dateRangeLabel}</span>
              <ChevronDown className="size-3.5 text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => selectPreset("this-month")}>This Month</DropdownMenuItem>
              <DropdownMenuItem onClick={() => selectPreset("last-month")}>Last Month</DropdownMenuItem>
              <DropdownMenuItem onClick={() => selectPreset("this-year")}>This Year</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Add Event button */}
          <button
            type="button"
            onClick={() => handleAddOpen()}
            className="inline-flex items-center gap-1.5 text-white bg-indigo-600 hover:bg-indigo-700 shadow font-semibold text-xs md:text-sm h-9 px-3 md:px-4 rounded-md cursor-pointer outline-none transition-colors"
          >
            <Plus className="size-4" />
            <span className="hidden sm:inline">Add Event</span>
            <span className="sm:hidden">Add</span>
          </button>
        </div>
      </header>

      {isLoading && events.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-32 gap-3 text-muted-foreground">
          <Loader2 className="size-8 animate-spin text-indigo-600" />
          <p className="text-xs font-semibold">Loading calendar data...</p>
        </div>
      ) : (
        <div className="space-y-4 min-w-0 p-3 md:p-5 animate-in fade-in duration-300">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Left: Calendar Grid + Events Table */}
            <div className="lg:col-span-2 space-y-4">
              <CalendarGrid
                currentDate={currentDate}
                setCurrentDate={setCurrentDate}
                events={events}
                onAddEvent={handleAddOpen}
                onEditEvent={handleEditOpen}
              />
              <CalendarEventsTable
                events={events}
                onEditEvent={handleEditOpen}
                onDeleteEvent={handleDeleteEvent}
              />
            </div>

            {/* Right: Summary Widgets */}
            <div className="lg:col-span-1 space-y-4">
              <CalendarMonthlyOverview currentDate={currentDate} events={events} />
              <CalendarTopCategoriesChart events={events} />
              <CalendarUpcomingEvents events={events} />
              <CalendarQuickActions onAddEvent={() => handleAddOpen()} />
            </div>
          </div>
        </div>
      )}

      {/* Add Event Dialog */}
      <AddEventDialog
        isOpen={isAddOpen}
        onOpenChange={setIsAddOpen}
        defaultDate={defaultDate}
        eventToEdit={eventToEdit}
        onSuccess={fetchEvents}
      />
    </>
  );
}
