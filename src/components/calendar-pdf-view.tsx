
"use client";

import React, { forwardRef } from 'react';
import type { ScheduleEvent } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format, getMonth } from 'date-fns';
import Image from "next/image";
import { cn } from '@/lib/utils';
import { schoolName } from '@/lib/data';

interface CalendarPdfViewProps {
  events: ScheduleEvent[];
}

const getEventTypeColor = (type?: string) => {
    switch(type) {
      case 'holiday':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'academic':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'exam':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-blue-100 text-blue-800 border-blue-200';
    }
}

export const CalendarPdfView = forwardRef<HTMLDivElement, CalendarPdfViewProps>(
  ({ events }, ref) => {
    const sortedEvents = [...events].sort((a, b) => a.date.getTime() - b.date.getTime());

    const eventsByMonth = sortedEvents.reduce((acc, event) => {
      const month = format(event.date, 'MMMM yyyy');
      if (!acc[month]) {
        acc[month] = [];
      }
      acc[month].push(event);
      return acc;
    }, {} as Record<string, ScheduleEvent[]>);
    
    const sortedMonths = Object.keys(eventsByMonth).sort((a, b) => {
        const [monthA, yearA] = a.split(' ');
        const [monthB, yearB] = b.split(' ');
        return new Date(parseInt(yearA), getMonth(new Date(a)), 1).getTime() - new Date(parseInt(yearB), getMonth(new Date(b)), 1).getTime();
    });


    return (
      <div ref={ref} className="light">
        <div className="bg-white p-8">
            <header className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b mb-8">
                <div className="flex items-center gap-4">
                    <Image src="/asq.png" alt="School Logo" width={50} height={50} data-ai-hint="logo" />
                    <div>
                        <h1 className="text-2xl font-bold font-headline text-primary">{schoolName}</h1>
                        <p className="text-muted-foreground">Official School Calendar</p>
                    </div>
                </div>
                <div className="text-center sm:text-right">
                    <p className="font-semibold">Academic Year: {new Date().getFullYear()}-{new Date().getFullYear() + 1}</p>
                    <p className="text-sm text-muted-foreground">Generated on: {format(new Date(), 'PPP')}</p>
                </div>
            </header>

            <main className="grid grid-cols-2 gap-x-8 gap-y-6">
            {sortedMonths.map(month => (
                <Card key={month} className="break-inside-avoid">
                <CardHeader>
                    <CardTitle>{month}</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3">
                    {eventsByMonth[month].map(event => (
                        <div key={`${event.id}-${event.title}`} className={cn("p-3 rounded-md border flex items-start gap-4", getEventTypeColor(event.type))}>
                        <div className="font-bold text-center flex-shrink-0 w-12">
                            <div className="text-lg leading-tight">{format(event.date, 'dd')}</div>
                            <div className="text-xs uppercase">{format(event.date, 'MMM')}</div>
                        </div>
                        <div>
                            <h4 className="font-semibold">{event.title}</h4>
                            <p className="text-sm opacity-80">
                                {event.is_all_day ? (
                                    event.endDate ? `All day from ${format(event.date, 'PPP')} to ${format(event.endDate, 'PPP')}` : 'All day'
                                ) : (
                                    event.endDate ? 
                                    `From ${format(event.date, 'p')} to ${format(event.endDate, 'PPP, p')}` :
                                    format(event.date, 'p')
                                )}
                            </p>
                            {event.description && <p className="text-xs opacity-70 mt-1">{event.description}</p>}
                        </div>
                        </div>
                    ))}
                    </div>
                </CardContent>
                </Card>
            ))}
            </main>
        </div>
      </div>
    );
  }
);

CalendarPdfView.displayName = "CalendarPdfView";
