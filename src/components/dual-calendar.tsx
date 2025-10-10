
"use client";

import React from "react";
import type { ScheduleEvent } from "@/lib/types";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { 
  format, 
  isSameDay, 
  isToday as isTodayGregorian, 
  startOfMonth, 
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  addMonths, 
  subMonths,
  getMonth,
  getYear
} from "date-fns";
import { Button } from "./ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface CalendarProps {
  events: ScheduleEvent[];
  onDayClick?: (date: Date) => void;
  onEventClick?: (event: ScheduleEvent) => void;
  isAdmin?: boolean;
}

const GREGORIAN_WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function DualCalendar({
  events,
  onDayClick,
  onEventClick,
  isAdmin,
}: CalendarProps) {
  const [currentDate, setCurrentDate] = React.useState(new Date());
  
  const handleDayClick = (date: Date) => {
    if (isAdmin && onDayClick) {
      onDayClick(date);
    } else {
      const dayEvents = events.filter((e) => e.date && isSameDay(e.date, date));
      if (dayEvents.length > 0 && onEventClick) {
        onEventClick(dayEvents[0]); // Show details for the first event
      }
    }
  };
  
  const renderDayCell = (day: Date, isCurrentMonth: boolean) => {
      const isToday = isTodayGregorian(day);
      const dayEvents = events.filter((e) => e.date && isSameDay(e.date, day));
      const hasHoliday = dayEvents.some((e) => e.type === "holiday");
      const hasAcademic = dayEvents.some((e) => e.type === "academic");
      const hasEvent = dayEvents.some((e) => !['holiday', 'academic'].includes(e.type));

      return (
        <TooltipProvider key={day.toISOString()} delayDuration={0}>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={() => handleDayClick(day)}
                disabled={!isCurrentMonth}
                className={cn(
                  "h-16 w-full rounded-lg flex flex-col items-center justify-center transition-colors relative focus:z-10",
                  (isAdmin || dayEvents.length > 0) ? "cursor-pointer" : "cursor-default",
                  isCurrentMonth ? "bg-card hover:bg-accent hover:text-accent-foreground" : "bg-card text-muted-foreground/50",
                  isToday && "ring-2 ring-primary",
                )}
              >
                <span className="text-sm font-medium">
                    {format(day, 'd')}
                </span>
                 <div className="flex space-x-1.5 mt-2">
                  {hasEvent && <div className="h-2 w-2 rounded-full bg-primary" />}
                  {hasHoliday && <div className="h-2 w-2 rounded-full bg-yellow-500" />}
                  {hasAcademic && <div className="h-2 w-2 rounded-full bg-green-500" />}
                </div>
              </button>
            </TooltipTrigger>
            <TooltipContent>
              <p className="font-semibold">{format(day, "MMMM d, yyyy")}</p>
              <div className="border-t my-2"></div>
              {dayEvents.length > 0 ? (
                dayEvents.map((e) => (
                  <p key={e.id} className="text-sm flex items-center gap-2">
                     <span className={cn("h-2 w-2 rounded-full",
                      e.type === 'holiday' ? 'bg-yellow-500' :
                      e.type === 'academic' ? 'bg-green-500' :
                      e.type === 'exam' ? 'bg-red-500' : 'bg-primary'
                     )} />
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
    };

  const renderGregorianCalendar = () => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const days = eachDayOfInterval({ start: startDate, end: endDate });

    return (
      <div className="grid grid-cols-7 gap-1">
          {GREGORIAN_WEEKDAYS.map((day) => (
            <div key={day} className="text-center font-medium text-muted-foreground text-sm py-2">
              {day}
            </div>
          ))}
          {days.map(day => renderDayCell(day, getMonth(day) === getMonth(currentDate)))}
      </div>
    );
  };
  
  const handlePrevMonth = () => {
    setCurrentDate(subMonths(currentDate, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(addMonths(currentDate, 1));
  };

  return (
    <div>
        <div id="calendar-navigation" className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" onClick={handlePrevMonth}>
                    <ChevronLeft className="h-4 w-4" />
                </Button>
                 <h2 className="text-xl font-semibold text-center w-48">
                    {format(currentDate, "MMMM yyyy")}
                </h2>
                <Button variant="outline" size="icon" onClick={handleNextMonth}>
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </div>
             <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-primary" />
                    <span>Event</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-yellow-500" />
                    <span>Holiday</span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-full bg-green-500" />
                    <span>Academic</span>
                </div>
            </div>
        </div>
        {renderGregorianCalendar()}
    </div>
  );
}
