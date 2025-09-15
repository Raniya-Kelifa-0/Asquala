
"use client";

import { useState } from 'react';
import type { ScheduleEvent } from '@/lib/types';
import { Button } from './ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from '@/lib/utils';

// Self-contained Ethiopian date conversion logic
const toEthiopian = (date: Date): { year: number, month: number, day: number } => {
    // This is a placeholder. For an accurate implementation, a robust conversion algorithm is needed.
    const gregYear = date.getFullYear();
    const gregMonth = date.getMonth() + 1;
    const gregDay = date.getDate();

    let etYear = gregYear - 8;
    if (gregMonth > 9 || (gregMonth === 9 && gregDay >= 11)) {
        etYear += 1;
    }

    // This is a highly simplified logic and serves as a placeholder.
    // A full implementation would require a more complex algorithm.
    const startOfEthiopianYear = new Date(gregYear, 8, 11);
    if (date < startOfEthiopianYear) {
      // Adjust for dates before Ethiopian new year
    }
    
    // Placeholder month and day calculation
    const etMonth = ((gregMonth + 3) % 12) + 1;
    const etDay = (gregDay + 20) % 30;

    return { year: etYear, month: etMonth, day: etDay || 1 };
};


interface EthiopianCalendarProps {
  events: ScheduleEvent[];
  onDayClick?: (date: Date) => void;
}

const ET_MONTHS = [
  'Meskerem', 'Tikimt', 'Hidar', 'Tahsas', 'Tirr', 'Yekatit', 
  'Megabit', 'Miyazya', 'Ginbot', 'Sene', 'Hamle', 'Nehase', 'Pagume'
];

const ET_WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function EthiopianCalendar({ events, onDayClick }: EthiopianCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date(2025, 8, 11)); // Start of 2018 E.C.

  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };
  
  const etDate = toEthiopian(currentDate);
  const etYear = etDate.year;
  const etMonth = etDate.month;
  const etDay = etDate.day;

  const monthName = ET_MONTHS[etMonth - 1];

  const getDaysInMonth = (year: number, month: number) => {
    if (month === 13) {
      // Leap year check for Pagume
      return (year % 4 === 3) ? 6 : 5; // Ethiopian leap year rule
    }
    return 30;
  };

  const daysInMonth = getDaysInMonth(etYear, etMonth);
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  
  const getEventsForDay = (day: number) => {
     return events.filter(e => {
        const eventEtDate = toEthiopian(e.date);
        return eventEtDate.year === etYear && eventEtDate.month === etMonth && eventEtDate.day === day;
     });
  }

  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-4">
        <Button variant="outline" size="icon" onClick={handlePrevMonth}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <h2 className="text-xl font-semibold">{monthName} {etYear}</h2>
        <Button variant="outline" size="icon" onClick={handleNextMonth}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
      <div className="grid grid-cols-7 gap-2">
        {ET_WEEKDAYS.map(day => (
          <div key={day} className="text-center font-medium text-muted-foreground">{day}</div>
        ))}
        {days.map(day => {
          const dayEvents = getEventsForDay(day);
          const hasHoliday = dayEvents.some(e => e.type === 'holiday');
          const hasEvent = dayEvents.some(e => e.type !== 'holiday');
          
          return (
            <TooltipProvider key={day} delayDuration={0}>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => {
                      if (onDayClick) {
                         // This conversion back to Gregorian is an approximation.
                         const gDate = new Date(currentDate);
                         gDate.setDate(gDate.getDate() + (day - etDay));
                         onDayClick(gDate);
                      }
                    }}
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
                  <p className="font-semibold">{`${monthName} ${day}, ${etYear}`}</p>
                  {dayEvents.map(e => (
                     <p key={e.id} className="text-sm text-muted-foreground">{e.title}</p>
                  ))}
                   {dayEvents.length === 0 && <p className="text-sm text-muted-foreground">No events</p>}
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )
        })}
      </div>
    </div>
  );
}
