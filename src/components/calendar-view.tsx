
"use client";

import { useState } from 'react';
import { DayPicker, Matcher } from 'react-day-picker';
import { holidays } from '@/lib/calendar-data';
import type { ScheduleEvent } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { PlusCircle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { format } from 'date-fns';

interface CalendarViewProps {
  initialEvents: ScheduleEvent[];
  isAdmin: boolean;
}

export function CalendarView({ initialEvents, isAdmin }: CalendarViewProps) {
  const [events, setEvents] = useState<ScheduleEvent[]>(initialEvents);
  const [selectedDay, setSelectedDay] = useState<Date | undefined>(undefined);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const holidayDates = holidays.map(h => h.date);
  const eventDates = events.map(e => e.date);

  const isSameDay = (d1: Date, d2: Date) => 
    d1.getDate() === d2.getDate() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getFullYear() === d2.getFullYear();

  const holidayMatcher: Matcher = (date) => holidayDates.some(h => isSameDay(h, date));
  const eventMatcher: Matcher = (date) => eventDates.some(e => isSameDay(e, date));

  const handleDayClick = (day: Date) => {
    if (isAdmin) {
      setSelectedDay(day);
      setIsDialogOpen(true);
    }
  };

  const handleAddEvent = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedDay) return;
    const form = event.currentTarget;
    const title = (form.elements.namedItem("title") as HTMLInputElement).value;
    const description = (form.elements.namedItem("description") as HTMLTextAreaElement).value;

    const newEvent: ScheduleEvent = {
      id: `event-${Date.now()}`,
      title,
      description,
      date: selectedDay,
      type: 'event',
    };
    
    setEvents([...events, newEvent]);
    form.reset();
    setIsDialogOpen(false);
    setSelectedDay(undefined);
  };
  
  const DayContent = (props: { date: Date }) => {
    const holiday = holidays.find(h => isSameDay(h.date, props.date));
    const event = events.find(e => isSameDay(e.date, props.date));

    if (holiday || event) {
      return (
         <TooltipProvider delayDuration={0}>
            <Tooltip>
                <TooltipTrigger asChild>
                    <div className="relative w-full h-full flex items-center justify-center">
                        {props.date.getDate()}
                    </div>
                </TooltipTrigger>
                <TooltipContent>
                    <p className="font-semibold">{holiday?.name || event?.title}</p>
                    {holiday && <p className="text-sm text-muted-foreground">{holiday.amharic_name}</p>}
                    {event && <p className="text-sm text-muted-foreground">{event.description}</p>}
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
      );
    }
    return <>{props.date.getDate()}</>;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2">
        <Card>
          <CardContent className="p-2 sm:p-4">
            <DayPicker
              mode="single"
              selected={selectedDay}
              onSelect={isAdmin ? setSelectedDay : undefined}
              onDayClick={isAdmin ? handleDayClick : undefined}
              modifiers={{ holiday: holidayMatcher, event: eventMatcher }}
              modifiersClassNames={{
                holiday: 'bg-green-100 text-green-800 font-bold rounded-full',
                event: 'bg-primary/20 text-primary font-bold rounded-full',
                selected: 'bg-primary text-primary-foreground',
                today: 'bg-accent text-accent-foreground',
              }}
              components={{
                DayContent: DayContent
              }}
              className="w-full"
              showOutsideDays
              fixedWeeks
            />
          </CardContent>
        </Card>
      </div>
      <aside>
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Events</CardTitle>
            <CardDescription>A list of holidays and school events.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 max-h-[60vh] overflow-y-auto">
            {[...holidays.map(h => ({ ...h, type: 'holiday' })), ...events]
              .filter(e => e.date >= new Date())
              .sort((a,b) => a.date.getTime() - b.date.getTime())
              .slice(0, 10)
              .map((item, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="flex flex-col items-center justify-center p-2 rounded-md bg-muted">
                    <span className="text-sm font-bold">{format(item.date, 'MMM')}</span>
                    <span className="text-lg font-bold">{format(item.date, 'd')}</span>
                  </div>
                  <div>
                     <p className="font-semibold">{item.type === 'holiday' ? item.name : (item as ScheduleEvent).title}</p>
                     <Badge variant={item.type === 'holiday' ? 'secondary' : 'default'} className="capitalize">{item.type}</Badge>
                  </div>
                </div>
              ))
            }
          </CardContent>
        </Card>
      </aside>

      {isAdmin && (
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Event for {selectedDay && format(selectedDay, 'PPP')}</DialogTitle>
              <DialogDescription>
                Create a new school event or announcement for this day.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddEvent}>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Event Title</Label>
                  <Input id="title" name="title" placeholder="e.g., Parent-Teacher Conference" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description (Optional)</Label>
                  <Textarea id="description" name="description" placeholder="Add more details here..." />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit">
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Add Event
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
