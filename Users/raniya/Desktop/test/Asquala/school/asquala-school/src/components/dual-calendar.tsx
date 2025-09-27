
"use client";

import {
    toEthiopian,
    toGregorian,
    getDaysInEthiopianMonth,
    ET_MONTHS,
} from '@/lib/ethiopian-calendar-converter';
import type { CalendarEventType } from '@/lib/types';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from '@/lib/utils';
import { format, parseISO, startOfDay } from 'date-fns';

interface DualCalendarProps {
    view: 'ethiopian' | 'gregorian';
    currentDate: Date;
    events: CalendarEventType[];
    onDayClick?: (date: Date) => void;
}

export function DualCalendar({ view, currentDate, events, onDayClick }: DualCalendarProps) {

    const renderHeader = () => {
        let title = '';
        if (view === 'ethiopian') {
            const etDate = toEthiopian(currentDate);
            title = `${ET_MONTHS[etDate.month - 1]} ${etDate.year}`;
        } else {
            title = format(currentDate, 'MMMM yyyy');
        }
        return (
            <h2 className="text-xl font-semibold text-center">{title}</h2>
        );
    };

    const renderDays = () => {
        const days = [];
        let startDate: Date;
        let month: number, year: number, daysInMonth: number;

        if (view === 'ethiopian') {
            const etDate = toEthiopian(currentDate);
            month = etDate.month;
            year = etDate.year;
            daysInMonth = getDaysInEthiopianMonth(year, month);
            startDate = toGregorian(year, month, 1);
        } else {
            month = currentDate.getMonth();
            year = currentDate.getFullYear();
            daysInMonth = new Date(year, month + 1, 0).getDate();
            startDate = new Date(year, month, 1);
        }
        
        const startingDay = (startDate.getUTCDay() + 6) % 7; // Adjust to make Monday the start of the week

        for (let i = 0; i < startingDay; i++) {
            days.push(<div key={`empty-${i}`} className="p-2 text-center"></div>);
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const date = (view === 'ethiopian') ? toGregorian(year, month, day) : new Date(Date.UTC(year, month, day));
            const dayStart = startOfDay(date);
            
            const dayEvents = events.filter(e => {
                const eventDate = startOfDay(parseISO(e.start));
                return eventDate.getTime() === dayStart.getTime();
            });

            const hasHoliday = dayEvents.some(e => e.type === 'holiday');
            const hasEvent = dayEvents.some(e => e.type !== 'holiday');

            let tooltipContent = '';
            if (view === 'ethiopian') {
                tooltipContent = format(date, 'MMMM d, yyyy');
            } else {
                const etDate = toEthiopian(date);
                tooltipContent = `${ET_MONTHS[etDate.month - 1]} ${etDate.day}, ${etDate.year}`;
            }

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
                      {dayEvents.length > 0 ? 
                        dayEvents.map(e => <p key={e.id} className="text-sm text-muted-foreground">{e.title}</p>)
                        : <p className="text-sm text-muted-foreground">No events</p>
                      }
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
            );
        }

        return days;
    };
    
    const weekDays = view === 'ethiopian' ? ['ሰ', 'ማ', 'ረ', 'ሐ', 'አ', 'ቅ', 'እ'] : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    return (
        <div className="w-full">
            {renderHeader()}
            <div className="grid grid-cols-7 gap-2 mt-4">
                {weekDays.map(day => (
                    <div key={day} className="text-center font-medium text-muted-foreground">{day}</div>
                ))}
                {renderDays()}
            </div>
        </div>
    );
}
