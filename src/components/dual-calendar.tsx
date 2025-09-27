
"use client";

import { useState } from "react";
import {
  toEthiopian,
  toGregorian,
  getDaysInEthiopianMonth,
  ET_MONTHS,
} from "@/lib/ethiopian-calendar-converter";
import type { ScheduleEvent } from "@/lib/types";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { format, isSameDay } from "date-fns";
import { Button } from "./ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface DualCalendarProps {
  initialDate: Date; // Gregorian starting point
  events: ScheduleEvent[];
  onDayClick?: (date: Date) => void;
}

const ET_WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function DualCalendar({
  initialDate,
  events,
  onDayClick,
}: DualCalendarProps) {
  const [currentMonthDate, setCurrentMonthDate] = useState(initialDate);

  // Navigation
  const handlePrevMonth = () => {
    setCurrentMonthDate((prev) => {
      const et = toEthiopian(prev);
      const firstOfMonth = toGregorian(et.year, et.month, 1);
      firstOfMonth.setDate(firstOfMonth.getDate() - 1); // move back to previous month
      return firstOfMonth;
    });
  };

  const handleNextMonth = () => {
    setCurrentMonthDate((prev) => {
      const et = toEthiopian(prev);
      const firstOfMonth = toGregorian(et.year, et.month, 1);
      firstOfMonth.setDate(firstOfMonth.getDate() + 31); // move forward to next month
      return firstOfMonth;
    });
  };

  // Current Ethiopian month
  const etDate = toEthiopian(currentMonthDate);
  const year = etDate.year;
  const month = etDate.month;

  const daysInMonth = getDaysInEthiopianMonth(year, month);
  const firstDayOfMonthGreg = toGregorian(year, month, 1);
  const startingDay = firstDayOfMonthGreg.getUTCDay(); // 0=Sun ... 6=Sat

  // Header
  const renderHeader = () => (
    <div className="flex justify-between items-center mb-4">
      <Button variant="outline" size="icon" onClick={handlePrevMonth}>
        <ChevronLeft className="h-4 w-4" />
      </Button>
      <h2 className="text-xl font-semibold text-center">
        {ET_MONTHS[month - 1]} {year}
      </h2>
      <Button variant="outline" size="icon" onClick={handleNextMonth}>
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );

  // Days grid
  const renderDays = () => {
    const days = [];

    // Empty cells before the first weekday
    for (let i = 0; i < startingDay; i++) {
      days.push(<div key={`empty-${i}`} className="p-2" />);
    }

    // Ethiopian month days
    for (let day = 1; day <= daysInMonth; day++) {
      const gregDate = toGregorian(year, month, day);

      const dayEvents = events.filter((e) => isSameDay(e.date, gregDate));
      const hasHoliday = dayEvents.some((e) => e.type === "holiday");
      const hasEvent = dayEvents.some((e) => e.type !== "holiday");

      days.push(
        <TooltipProvider key={day} delayDuration={0}>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={() => onDayClick?.(gregDate)}
                className={cn(
                  "h-12 w-12 rounded-full flex items-center justify-center transition-colors",
                  "hover:bg-accent hover:text-accent-foreground",
                  hasHoliday && "bg-green-100 text-green-800 font-bold",
                  hasEvent && "bg-primary/20 text-primary font-bold",
                  onDayClick && "cursor-pointer"
                )}
              >
                {day}
              </button>
            </TooltipTrigger>
            <TooltipContent>
              <p className="font-semibold">{format(gregDate, "MMMM d, yyyy")}</p>
              {dayEvents.length > 0 ? (
                dayEvents.map((e) => (
                  <p key={e.id} className="text-sm text-muted-foreground">
                    {e.title}
                  </p>
                ))
              ) : (
                <p className="text-sm">No events</p>
              )}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      );
    }

    return days;
  };

  return (
    <div className="w-full">
      {renderHeader()}
      <div className="grid grid-cols-7 gap-2 mt-4">
        {ET_WEEKDAYS.map((day) => (
          <div
            key={day}
            className="text-center font-medium text-muted-foreground"
          >
            {day}
          </div>
        ))}
        {renderDays()}
      </div>
    </div>
  );
}
