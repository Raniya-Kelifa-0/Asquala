
"use client";

import React, { useState } from "react";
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
import { format, isSameDay, isToday } from "date-fns";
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

  const etDate = toEthiopian(currentMonthDate);
  const [etYear, setEtYear] = useState(etDate.year);
  const [etMonth, setEtMonth] = useState(etDate.month);

  const handlePrevMonth = () => {
    if (etMonth === 1) {
      setEtMonth(13);
      setEtYear(etYear - 1);
    } else {
      setEtMonth(etMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (etMonth === 13) {
      setEtMonth(1);
      setEtYear(etYear + 1);
    } else {
      setEtMonth(etMonth + 1);
    }
  };

  React.useEffect(() => {
    setCurrentMonthDate(toGregorian(etYear, etMonth, 1));
  }, [etYear, etMonth]);

  const daysInMonth = getDaysInEthiopianMonth(etYear, etMonth);
  const firstDayOfMonthGreg = toGregorian(etYear, etMonth, 1);
  const startingDay = firstDayOfMonthGreg.getUTCDay();

  const renderHeader = () => (
    <div className="flex justify-between items-center mb-4">
      <Button variant="outline" size="icon" onClick={handlePrevMonth}>
        <ChevronLeft className="h-4 w-4" />
      </Button>
      <h2 className="text-xl font-semibold text-center">
        {ET_MONTHS[etMonth - 1]} {etYear}
      </h2>
      <Button variant="outline" size="icon" onClick={handleNextMonth}>
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );

  const renderDays = () => {
    const days = [];
    for (let i = 0; i < startingDay; i++) {
      days.push(<div key={`empty-${i}`} className="p-2" />);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const gregDate = toGregorian(etYear, etMonth, day);
      const today = isToday(gregDate);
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
                  "h-16 w-16 rounded-lg flex flex-col items-center justify-center transition-colors relative",
                  "hover:bg-accent hover:text-accent-foreground",
                  today && "ring-2 ring-blue-500",
                  onDayClick && "cursor-pointer"
                )}
              >
                <span className={cn(
                    "text-sm",
                    hasHoliday ? 'text-green-600 font-bold' : 'text-foreground',
                )}>
                    {day}
                </span>
                 <div className="flex space-x-1 mt-1">
                  {hasEvent && <div className="h-1.5 w-1.5 rounded-full bg-primary" />}
                  {hasHoliday && <div className="h-1.5 w-1.5 rounded-full bg-green-500" />}
                </div>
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
                <p className="text-sm text-muted-foreground">No events</p>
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
