
"use client";

import React, { useState, useEffect } from "react";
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
  getYear,
  getDate,
  setDate
} from "date-fns";
import { Button } from "./ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Switch } from "./ui/switch";
import { Label } from "./ui/label";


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
  const [view, setView] = useState<'gregorian' | 'ethiopian'>('gregorian');
  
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
  
  const renderDayCell = (day: Date, isCurrentMonth: boolean, inEthiopianView: boolean = false) => {
      const isToday = isTodayGregorian(day);
      const dayEvents = events.filter((e) => e.date && isSameDay(e.date, day));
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
                  (isAdmin || dayEvents.length > 0) ? "cursor-pointer" : "cursor-default",
                  isCurrentMonth ? "bg-card hover:bg-accent hover:text-accent-foreground" : "bg-card text-muted-foreground/50",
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
  
 const renderEthiopianCalendar = () => {
    const etDate = toEthiopian(currentDate);
    let etYear = etDate.year;
    let etMonth = etDate.month;

    const daysInMonth = getDaysInEthiopianMonth(etYear, etMonth);
    const firstDayOfMonthGreg = toGregorian(etYear, etMonth, 1);
    const startingDay = firstDayOfMonthGreg.getUTCDay(); // Sunday is 0, Monday is 1, etc.

    const dayCells = [];
    for (let i = 0; i < startingDay; i++) {
      dayCells.push(<div key={`empty-${i}`} className="p-2 h-16 w-full" />);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const gregDate = toGregorian(etYear, etMonth, day);
      dayCells.push(renderDayCell(gregDate, true, true));
    }
    
    return (
       <div className="grid grid-cols-7 gap-1">
          {ET_WEEKDAYS.map((day) => (
            <div key={day} className="text-center font-medium text-muted-foreground text-sm py-2">
              {day}
            </div>
          ))}
          {dayCells}
        </div>
    );
  };

  const handlePrevMonth = () => {
    if (view === 'gregorian') {
      setCurrentDate(subMonths(currentDate, 1));
    } else {
      let et = toEthiopian(currentDate);
      let newMonth = et.month - 1;
      let newYear = et.year;
      if (newMonth < 1) {
        newMonth = 13;
        newYear -= 1;
      }
      setCurrentDate(toGregorian(newYear, newMonth, 1));
    }
  };

  const handleNextMonth = () => {
    if (view === 'gregorian') {
      setCurrentDate(addMonths(currentDate, 1));
    } else {
       let et = toEthiopian(currentDate);
       let newMonth = et.month + 1;
       let newYear = et.year;
       if (newMonth > 13) {
         newMonth = 1;
         newYear += 1;
       }
       setCurrentDate(toGregorian(newYear, newMonth, 1));
    }
  };

  const handleViewChange = (checked: boolean) => {
    const newView = checked ? 'ethiopian' : 'gregorian';
    if (view !== newView) {
      if (newView === 'ethiopian') {
        const etDate = toEthiopian(currentDate);
        setCurrentDate(toGregorian(etDate.year, etDate.month, 1));
      } else {
        const gregDate = startOfMonth(currentDate);
        setCurrentDate(gregDate);
      }
      setView(newView);
    }
  };

  const getCalendarTitle = () => {
    if (view === 'gregorian') {
      return format(currentDate, "MMMM yyyy");
    } else {
      const et = toEthiopian(currentDate);
      return `${ET_MONTHS[et.month - 1]} ${et.year}`;
    }
  }

  return (
    <div>
        <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" onClick={handlePrevMonth}>
                    <ChevronLeft className="h-4 w-4" />
                </Button>
                 <h2 className="text-xl font-semibold text-center w-48">
                    {getCalendarTitle()}
                </h2>
                <Button variant="outline" size="icon" onClick={handleNextMonth}>
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </div>
            <div className="flex items-center space-x-2">
                <Label htmlFor="calendar-switch">Gregorian</Label>
                <Switch
                    id="calendar-switch"
                    checked={view === 'ethiopian'}
                    onCheckedChange={handleViewChange}
                />
                <Label htmlFor="calendar-switch">Ethiopian</Label>
            </div>
        </div>
        {view === 'gregorian' ? renderGregorianCalendar() : renderEthiopianCalendar()}
    </div>
  );
}
