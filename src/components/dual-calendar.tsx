
"use client";

import { useState } from 'react';
import {
    toEthiopian,
    toGregorian,
    getDaysInEthiopianMonth,
    ET_MONTHS,
} from '@/lib/ethiopian-calendar-converter';
import type { ScheduleEvent } from '@/lib/types';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Button } from './ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface DualCalendarProps {
    view: 'ethiopian';
    initialDate: Date;
    events: ScheduleEvent[];
    onDayClick?: (date: Date) => void;
}

const ET_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function DualCalendar({ initialDate, events, onDayClick }: DualCalendarProps) {
    const [currentMonthDate, setCurrentMonthDate] = useState(initialDate);

    const handlePrevMonth = () => {
      setCurrentMonthDate(prev => {
        const et = toEthiopian(prev);
        // Move to the first of the current Ethiopian month, then subtract a day to go to the previous month.
        const firstOfMth = toGregorian(et.year, et.month, 1);
        firstOfMth.setDate(firstOfMth.getDate() - 1);
        return firstOfMth;
      });
    };

    const handleNextMonth = () => {
       setCurrentMonthDate(prev => {
        const et = toEthiopian(prev);
        // Move to the first of the current Ethiopian month, then add 31 days to guarantee we are in the next month.
        const firstOfMth = toGregorian(et.year, et.month, 1);
        firstOfMth.setDate(firstOfMth.getDate() + 31);
        return firstOfMth;
      });
    };

    const etDate = toEthiopian(currentMonthDate);
    const month = etDate.month;
    const year = etDate.year;

    const renderHeader = () => {
        return (
             <div className="flex justify-between items-center mb-4">
                <Button variant="outline" size="icon" onClick={handlePrevMonth}>
                    <ChevronLeft className="h-4 w-4" />
                </Button>
                <h2 className="text-xl font-semibold text-center">{`${ET_MONTHS[month - 1]} ${year}`}</h2>
                <Button variant="outline" size="icon" onClick={handleNextMonth}>
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </div>
        );
    };

    const renderDays = () => {
        const days = [];
        const daysInMonth = getDaysInEthiopianMonth(year, month);
        const firstDayOfMonth_ET = toGregorian(year, month, 1);
        const startingDay = firstDayOfMonth_ET.getUTCDay();

        for (let i = 0; i < startingDay; i++) {
            days.push(<div key={`empty-${i}`} className="p-2 text-center"></div>);
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const date = toGregorian(year, month, day);
            const dayEvents = events.filter(e => 
                e.date.getUTCDate() === date.getUTCDate() &&
                e.date.getUTCMonth() === date.getUTCMonth() &&
                e.date.getUTCFullYear() === date.getUTCFullYear()
            );

            const hasHoliday = dayEvents.some(e => e.type === 'holiday');
            const hasEvent = dayEvents.some(e => e.type !== 'holiday');
            
            const tooltipContent = format(date, 'MMMM d, yyyy');

            days.push(
                <TooltipProvider key={day} delayDuration={0}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        onClick={() => onDayClick?.(date)}
                        className={cn(
                          "h-12 w-12 rounded-full flex items-center justify-center relative transition-colors",
                          "hover:bg-accent hover:text-accent-foreground",
                           onDayClick && "cursor-pointer",
                           hasHoliday && "bg-green-100 text-green-800 font-bold",
                           hasEvent && "bg-primary/20 text-primary font-bold",
                        )}
                      >
                        {day}
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="font-semibold">{tooltipContent}</p>
                      {dayEvents.map(e => <p key={e.id} className="text-sm text-muted-foreground">{e.title}</p>)}
                      {dayEvents.length === 0 && <p className="text-sm">No events</p>}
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
                {ET_WEEKDAYS.map(day => (
                    <div key={day} className="text-center font-medium text-muted-foreground">{day}</div>
                ))}
                {renderDays()}
            </div>
        </div>
    );
}
