
"use client";

import React, { useState, useMemo } from "react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";


interface DualCalendarProps {
  events: ScheduleEvent[];
  onDayClick?: (date: Date) => void;
  onEventClick?: (event: ScheduleEvent) => void;
  isAdmin?: boolean;
}

const GREGORIAN_WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const ET_WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function DualCalendar({
  events,
  onDayClick,
  onEventClick,
  isAdmin,
}: DualCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const handleDayClick = (date: Date) => {
    if (isAdmin) {
      onDayClick?.(date);
    } else {
      const dayEvents = events.filter((e) => isSameDay(e.date, date));
      if (dayEvents.length > 0) {
        onEventClick?.(dayEvents[0]); // Show details for the first event
      }
    }
  };
  
  const renderDayCell = (day: Date, isCurrentMonth: boolean, inEthiopianView: boolean = false) => {
      const isToday = isTodayGregorian(day);
      const dayEvents = events.filter((e) => isSameDay(e.date, day));
      const hasHoliday = dayEvents.some((e) => e.type === "holiday");
      const hasEvent = dayEvents.some((e) => e.type !== "holiday");
      const etDate = toEthiopian(day);
      const etDateString = `${ET_MONTHS[etDate.month - 1]} ${etDate.day}, ${etDate.year}`;


      return (
        <TooltipProvider key={day.toISOString()} delayDuration={0}>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={() => handleDayClick(day)}
                disabled={!isCurrentMonth}
                className={cn(
                  "h-16 w-full rounded-lg flex flex-col items-center justify-center transition-colors relative focus:z-10",
                  isAdmin ? "cursor-pointer" : "cursor-default",
                  isCurrentMonth ? "hover:bg-accent hover:text-accent-foreground" : "text-muted-foreground/50",
                  isToday && "ring-2 ring-primary",
                )}
              >
                <span className="text-sm font-medium">
                    {inEthiopianView ? etDate.day : format(day, 'd')}
                </span>
                 <div className="flex space-x-1.5 mt-2">
                  {hasEvent && <div className="h-2 w-2 rounded-full bg-primary" />}
                  {hasHoliday && <div className="h-2 w-2 rounded-full bg-yellow-500" />}
                </div>
              </button>
            </TooltipTrigger>
            <TooltipContent>
              <p className="font-semibold">{format(day, "MMMM d, yyyy")}</p>
              <p className="text-sm text-muted-foreground">{etDateString}</p>
              <div className="border-t my-2"></div>
              {dayEvents.length > 0 ? (
                dayEvents.map((e) => (
                  <p key={e.id} className="text-sm flex items-center gap-2">
                     <span className={cn("h-2 w-2 rounded-full", e.type === 'holiday' ? 'bg-yellow-500' : 'bg-primary')} />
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
      <>
        <div className="flex justify-between items-center mb-4">
          <Button variant="outline" size="icon" onClick={() => setCurrentDate(subMonths(currentDate, 1))}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <h2 className="text-xl font-semibold text-center">
            {format(currentDate, "MMMM yyyy")}
          </h2>
          <Button variant="outline" size="icon" onClick={() => setCurrentDate(addMonths(currentDate, 1))}>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        <div className="grid grid-cols-7 gap-1">
          {GREGORIAN_WEEKDAYS.map((day) => (
            <div key={day} className="text-center font-medium text-muted-foreground text-sm">
              {day}
            </div>
          ))}
          {days.map(day => renderDayCell(day, getMonth(day) === getMonth(currentDate)))}
        </div>
      </>
    );
  };
  
  const renderEthiopianCalendar = () => {
    const etDate = toEthiopian(currentDate);
    let etYear = etDate.year;
    let etMonth = etDate.month;
    
    const handlePrevMonth = () => {
      let newYear = etYear;
      let newMonth = etMonth - 1;
      if (newMonth < 1) {
        newMonth = 13;
        newYear -= 1;
      }
      setCurrentDate(toGregorian(newYear, newMonth, 1));
    };

    const handleNextMonth = () => {
      let newYear = etYear;
      let newMonth = etMonth + 1;
      if (newMonth > 13) {
        newMonth = 1;
        newYear += 1;
      }
      setCurrentDate(toGregorian(newYear, newMonth, 1));
    };

    const daysInMonth = getDaysInEthiopianMonth(etYear, etMonth);
    const firstDayOfMonthGreg = toGregorian(etYear, etMonth, 1);
    const startingDay = firstDayOfMonthGreg.getUTCDay();

    const dayCells = [];
    for (let i = 0; i < startingDay; i++) {
      dayCells.push(<div key={`empty-${i}`} className="p-2 h-16 w-full" />);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const gregDate = toGregorian(etYear, etMonth, day);
      dayCells.push(renderDayCell(gregDate, true, true));
    }
    
    return (
       <>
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
        <div className="grid grid-cols-7 gap-1">
          {ET_WEEKDAYS.map((day) => (
            <div key={day} className="text-center font-medium text-muted-foreground text-sm">
              {day}
            </div>
          ))}
          {dayCells}
        </div>
       </>
    );
  };

  return (
    <Tabs defaultValue="gregorian" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="gregorian">Gregorian Calendar</TabsTrigger>
        <TabsTrigger value="ethiopian">Ethiopian Calendar</TabsTrigger>
        </TabsList>
        <TabsContent value="gregorian" className="mt-6">
           {renderGregorianCalendar()}
        </TabsContent>
        <TabsContent value="ethiopian" className="mt-6">
            {renderEthiopianCalendar()}
        </TabsContent>
    </Tabs>
  );
}
