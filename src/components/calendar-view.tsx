
'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { format, startOfMonth, endOfMonth, addMonths, addDays, getDaysInMonth, isSameDay, isToday } from 'date-fns';
import { PlusCircle, Upload, Download, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import type { Holiday, ScheduleEvent } from '@/lib/types';
import { toEthiopian, toGregorian, getDaysInEthiopianMonth, ET_MONTHS, ET_WEEKDAYS, GREG_WEEKDAYS } from '@/lib/calendar-helpers';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from './ui/skeleton';


const CalendarSkeleton = () => (
    <div className="p-4">
        <div className="flex justify-between items-center mb-4">
            <Skeleton className="h-10 w-10 rounded-full" />
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-10 w-10 rounded-full" />
        </div>
        <div className="grid grid-cols-7 gap-1 mb-2">
            {[...Array(7)].map((_, i) => <Skeleton key={i} className="h-10 w-10" />)}
        </div>
        <div className="grid grid-cols-7 gap-1">
            {[...Array(35)].map((_, i) => <Skeleton key={i} className="h-10 w-10 rounded-full" />)}
        </div>
    </div>
);


const DualCalendar = ({ view, currentDate, events, onDayClick }: { view: string, currentDate: Date, events: (ScheduleEvent | Holiday)[], onDayClick?: (day: Date) => void }) => {
    const renderMonth = useCallback(() => {
        let startDate, daysInMonth, startWeekday;
        const today = new Date();

        if (view === 'ethiopian') {
            const etDate = toEthiopian(currentDate);
            startDate = toGregorian(etDate.year, etDate.month, 1);
            daysInMonth = getDaysInEthiopianMonth(etDate.year, etDate.month);
            startWeekday = ET_WEEKDAYS[startDate.getDay()];
        } else {
            startDate = startOfMonth(currentDate);
            daysInMonth = getDaysInMonth(currentDate);
            startWeekday = format(startDate, 'EEEE');
        }

        const firstDayIndex = view === 'ethiopian' ? ET_WEEKDAYS.indexOf(startWeekday) : (startDate.getDay() === 0 ? 6 : startDate.getDay() - 1);
        const calendarDays = [];

        for (let i = 0; i < firstDayIndex; i++) {
            calendarDays.push(<div key={`empty-${i}`} className="h-10 w-10 flex items-center justify-center"></div>);
        }

        for (let i = 1; i <= daysInMonth; i++) {
            const dayDate = view === 'ethiopian' 
                ? toGregorian(toEthiopian(currentDate).year, toEthiopian(currentDate).month, i)
                : addDays(startDate, i - 1);
                
            const dayEvents = events.filter(e => isSameDay(new Date(e.date), dayDate));
            const isTodayHighlight = isSameDay(dayDate, today);
            const isEventDay = dayEvents.length > 0;

            calendarDays.push(
                <div
                    key={i}
                    onClick={() => onDayClick?.(dayDate)}
                    className={`relative h-10 w-10 flex items-center justify-center rounded-full cursor-pointer transition-colors ${
                        onDayClick ? 'hover:bg-accent' : 'cursor-default'
                    } ${
                        isTodayHighlight 
                            ? 'bg-primary text-primary-foreground font-bold' 
                            : isEventDay 
                                ? 'bg-blue-100 dark:bg-blue-800' 
                                : ''
                    }`}
                >
                    <span className="text-sm">{i}</span>
                    {isEventDay && (
                        <div className="absolute bottom-1 right-1 h-1.5 w-1.5 bg-red-500 rounded-full"></div>
                    )}
                </div>
            );
        }
        
        return calendarDays;
    }, [view, currentDate, events, onDayClick]);

    return (
        <div className="flex flex-col items-center w-full">
            <div className="grid grid-cols-7 gap-1 text-sm text-center text-muted-foreground w-full mb-2">
                {(view === 'ethiopian' ? ET_WEEKDAYS : GREG_WEEKDAYS).map(day => (
                    <div key={day} className="h-10 w-10 flex items-center justify-center font-semibold">
                        {view === 'ethiopian' ? day : day.substring(0, 1)}
                    </div>
                ))}
            </div>
            <div className="grid grid-cols-7 gap-1 text-center w-full">
                {renderMonth()}
            </div>
        </div>
    );
};


export function CalendarView({ isAdmin }: { isAdmin: boolean }) {
    const [events, setEvents] = useState<ScheduleEvent[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedDay, setSelectedDay] = useState<Date | undefined>(undefined);
    const [isAddEventDialogOpen, setAddEventDialogOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [currentDate, setCurrentDate] = useState(new Date(2025, 8, 11)); // Start of 2018 E.C.
    const [view, setView] = useState('ethiopian');
    const { toast } = useToast();

    const fetchEvents = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const token = localStorage.getItem('authToken');
            if (!token) throw new Error('Authentication token not found.');

            const response = await fetch('/api/events', {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Failed to fetch events');
            }
            const data = await response.json();
            setEvents(data);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchEvents();
    }, []);


    const handleDayClick = (day: Date) => {
        if (isAdmin) {
            setSelectedDay(day);
            setAddEventDialogOpen(true);
        }
    };

    const handleAddEvent = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!selectedDay) return;
        setIsSubmitting(true);

        const form = event.currentTarget;
        const title = (form.elements.namedItem("title") as HTMLInputElement).value;
        const description = (form.elements.namedItem("description") as HTMLTextAreaElement).value;

        const newEventPayload = {
            title,
            description,
            start_date: selectedDay.toISOString(),
            type: 'school_event',
            academic_year: '2025-2026', // This should be dynamic in a real app
        };

        try {
            const token = localStorage.getItem('authToken');
            const response = await fetch('/api/events', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify(newEventPayload),
            });

            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Failed to create event');
            }
            
            await fetchEvents(); // Refresh the event list
            toast({ title: "Event Added!", description: `"${title}" has been added to the calendar.` });
            
            form.reset();
            setAddEventDialogOpen(false);
            setSelectedDay(undefined);
        } catch (err: any) {
            toast({
                title: "Error",
                description: `Could not add event: ${err.message}`,
                variant: "destructive"
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handlePrevMonth = () => {
        if (view === 'gregorian') {
            setCurrentDate(prev => addMonths(prev, -1));
        } else {
            const etDate = toEthiopian(currentDate);
            let newEtMonth = etDate.month - 1;
            let newEtYear = etDate.year;
            if (newEtMonth < 1) {
                newEtMonth = 13;
                newEtYear--;
            }
            setCurrentDate(toGregorian(newEtYear, newEtMonth, 1));
        }
    };

    const handleNextMonth = () => {
        if (view === 'gregorian') {
            setCurrentDate(prev => addMonths(prev, 1));
        } else {
            const etDate = toEthiopian(currentDate);
            let newEtMonth = etDate.month + 1;
            let newEtYear = etDate.year;
            if (newEtMonth > 13) {
                newEtMonth = 1;
                newEtYear++;
            }
            setCurrentDate(toGregorian(newEtYear, newEtMonth, 1));
        }
    };

    const UpcomingEvents = useMemo(() => {
        const startDate = startOfMonth(currentDate);
        const endDate = endOfMonth(addMonths(currentDate, 1));

        const upcoming = events
            .filter(e => new Date(e.date) >= startDate && new Date(e.date) <= endDate)
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

        return (
            <div className="space-y-4">
                {upcoming.length > 0 ? (
                    upcoming.map((item) => {
                        const itemDate = new Date(item.date);
                        let formattedDate;
                        if (view === 'ethiopian') {
                            const etDate = toEthiopian(itemDate);
                            formattedDate = `${ET_MONTHS[etDate.month - 1]} ${etDate.day}, ${etDate.year}`;
                        } else {
                            formattedDate = format(itemDate, 'MMM d, yyyy');
                        }

                        return (
                            <div key={item.id} className="flex items-start gap-3 p-2 rounded-md hover:bg-muted/50">
                                <div className="flex-shrink-0">
                                    <Badge variant={item.type === 'holiday' ? 'secondary' : 'default'} className="capitalize mt-1 text-xs">{item.type.replace('_', ' ')}</Badge>
                                </div>
                                <div>
                                    <p className="font-semibold text-sm">{item.title}</p>
                                    <p className="text-xs text-muted-foreground">{formattedDate}</p>
                                    {item.description && <p className="text-xs text-muted-foreground">{item.description}</p>}
                                </div>
                            </div>
                        );
                    })
                ) : <p className="text-sm text-muted-foreground p-2">No events for this period.</p>}
            </div>
        );
    }, [events, view, currentDate]);

    const getMonthTitle = () => {
        if (view === 'ethiopian') {
            const etDate = toEthiopian(currentDate);
            return `${ET_MONTHS[etDate.month - 1]} ${etDate.year}`;
        }
        return format(currentDate, 'MMMM yyyy');
    };

    return (
      <div className="space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <CardTitle>School & Holiday Calendar</CardTitle>
                  <CardDescription>
                    {isAdmin ? 'Click on a date to add a new event.' : 'View all official holidays and school events.'}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-4">
                  <div className="flex items-center space-x-2">
                    <Label htmlFor="calendar-mode" className="text-sm">Ethiopian</Label>
                    <Switch
                      id="calendar-mode"
                      checked={view === 'gregorian'}
                      onCheckedChange={(checked) => setView(checked ? 'gregorian' : 'ethiopian')}
                    />
                    <Label htmlFor="calendar-mode" className="text-sm">Gregorian</Label>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-2 sm:p-4">
                 {isLoading ? <CalendarSkeleton /> : error ? <div className="text-center text-destructive p-8">{error}</div> :
                    <>
                        <div className="flex justify-between items-center mb-4 px-2">
                            <Button variant="outline" size="icon" onClick={handlePrevMonth}>
                                <ChevronLeft className="h-4 w-4" />
                            </Button>
                            <h2 className="text-xl font-semibold text-center">{getMonthTitle()}</h2>
                            <Button variant="outline" size="icon" onClick={handleNextMonth}>
                                <ChevronRight className="h-4 w-4" />
                            </Button>
                        </div>
                        <DualCalendar
                            view={view}
                            currentDate={currentDate}
                            events={events}
                            onDayClick={isAdmin ? handleDayClick : undefined}
                        />
                    </>
                 }
              </CardContent>
            </Card>
          </div>
          <aside>
            <Card>
              <CardHeader>
                <CardTitle>Upcoming Events</CardTitle>
                <CardDescription>Events for the current & next month.</CardDescription>
              </CardHeader>
              <CardContent className="max-h-[60vh] overflow-y-auto">
                {isLoading ? <div className="space-y-4">
                    {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
                </div> : UpcomingEvents}
              </CardContent>
            </Card>
          </aside>
        </div>

        {isAdmin && (
            <Dialog open={isAddEventDialogOpen} onOpenChange={setAddEventDialogOpen}>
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
                    <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PlusCircle className="mr-2 h-4 w-4" />}
                        {isSubmitting ? 'Adding...' : 'Add Event'}
                    </Button>
                </DialogFooter>
                </form>
            </DialogContent>
            </Dialog>
        )}
      </div>
    );
}
