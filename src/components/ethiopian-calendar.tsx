"use client";

// Add these declarations at the top of your file
declare module 'ethiopian-date' {
  export function toEthiopian(year: number, month: number, day: number): [number, number, number];
  export function toEthiopian(date: Date): [number, number, number];
  export function toGregorian(year: number, month: number, day: number): Date;
  export function toGregorian(ethiopianDate: [number, number, number]): Date;
}

// Your existing imports
import { toEthiopian, toGregorian } from "ethiopian-date";

import { useState } from "react";
import type { ScheduleEvent } from "@/lib/types";
import { Button } from "./ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface EthiopianCalendarProps {
  events: ScheduleEvent[];
  onDayClick?: (date: Date) => void;
}

const ET_MONTHS = [
  "Meskerem",
  "Tikimt",
  "Hidar",
  "Tahsas",
  "Tirr",
  "Yekatit",
  "Megabit",
  "Miyazya",
  "Ginbot",
  "Sene",
  "Hamle",
  "Nehase",
  "Pagume",
];

const ET_WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function EthiopianCalendar({
  events,
  onDayClick,
}: EthiopianCalendarProps) {
  // Start at Ethiopian New Year (2025-09-11 Gregorian = 2018-01-01 EC)
  const [currentEtYear, setCurrentEtYear] = useState(2018);
  const [currentEtMonth, setCurrentEtMonth] = useState(1);

  const handlePrevMonth = () => {
    if (currentEtMonth === 1) {
      setCurrentEtYear((y) => y - 1);
      setCurrentEtMonth(13);
    } else {
      setCurrentEtMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentEtMonth === 13) {
      setCurrentEtYear((y) => y + 1);
      setCurrentEtMonth(1);
    } else {
      setCurrentEtMonth((m) => m + 1);
    }
  };

  const daysInMonth =
    currentEtMonth === 13
      ? currentEtYear % 4 === 3 // Ethiopian leap year rule
        ? 6
        : 5
      : 30;

  const getEventsForDay = (day: number) => {
    return events.filter((e) => {
      // Convert Gregorian date to Ethiopian
      const ethiopianDate = toEthiopian(e.date);
      return ethiopianDate[0] === currentEtYear && 
             ethiopianDate[1] === currentEtMonth && 
             ethiopianDate[2] === day;
    });
  };

  const handleDayClick = (day: number) => {
    if (onDayClick) {
      // Convert Ethiopian date back to Gregorian
      const gregorianDate = toGregorian(currentEtYear, currentEtMonth, day);
      onDayClick(gregorianDate);
    }
  };

  const monthName = ET_MONTHS[currentEtMonth - 1];
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <div className="p-4">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <Button variant="outline" size="icon" onClick={handlePrevMonth}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <h2 className="text-xl font-semibold">
          {monthName} {currentEtYear}
        </h2>
        <Button variant="outline" size="icon" onClick={handleNextMonth}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Weekdays */}
      <div className="grid grid-cols-7 gap-2">
        {ET_WEEKDAYS.map((day) => (
          <div
            key={day}
            className="text-center font-medium text-muted-foreground"
          >
            {day}
          </div>
        ))}

        {/* Days */}
        {days.map((day) => {
          const dayEvents = getEventsForDay(day);
          const hasHoliday = dayEvents.some((e) => e.type === "holiday");
          const hasEvent = dayEvents.some((e) => e.type !== "holiday");

          return (
            <TooltipProvider key={day} delayDuration={0}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => handleDayClick(day)}
                    className={cn(
                      "h-12 w-12 rounded-full flex items-center justify-center relative transition-colors",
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
                  <p className="font-semibold">
                    {`${monthName} ${day}, ${currentEtYear}`}
                  </p>
                  {dayEvents.map((e) => (
                    <p
                      key={e.id}
                      className="text-sm text-muted-foreground"
                    >
                      {e.title}
                    </p>
                  ))}
                  {dayEvents.length === 0 && (
                    <p className="text-sm text-muted-foreground">No events</p>
                  )}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          );
        })}
      </div>
    </div>
  );
}