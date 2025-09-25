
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
import type { ScheduleEvent } from '@/lib/types';
import { toEthiopian, toGregorian, getDaysInEthiopianMonth, ET_MONTHS, WEEKDAYS as ET_WEEKDAYS } from '@/lib/ethiopian-calendar-converter';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from './ui/skeleton';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

const GREG_WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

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


const DualCalendar = ({ view, currentDate, events, onDayClick }: { view: string, currentDate: Date, events: ScheduleEvent[], onDayClick?: (day: Date) => void }) => {
    const renderMonth = useCallback(() => {
        let startDate, daysInMonth;
        const today = new Date();

        if (view === 'ethiopian') {
            const etDate = toEthiopian(currentDate);
            startDate = toGregorian(etDate.year, etDate.month, 1);
            daysInMonth = getDaysInEthiopianMonth(etDate.year, etDate.month);
        } else {
            startDate = startOfMonth(currentDate);
            daysInMonth = getDaysInMonth(currentDate);
        }

        const firstDayIndex = (startDate.getDay() + 6) % 7; // Monday is 0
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
                        {day.substring(0, 3)}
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
    const [allEvents, setAllEvents] = useState<ScheduleEvent[]>([]);
    const [academicYears, setAcademicYears] = useState<string[]>([]);
    const [selectedAcademicYear, setSelectedAcademicYear] = useState<string>('');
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

            console.log(token)
console.log(response)
console.log(response.json())
            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.error || 'Failed to fetch events');
            }
            const data: ScheduleEvent[] = await response.json();
            setAllEvents(data);

            const years = [...new Set(data.map(event => event.academic_year))].sort().reverse();
            setAcademicYears(years);
            if (years.length > 0) {
              setSelectedAcademicYear(years[0]);
            }

        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchEvents();
    }, []);

    const filteredEvents = useMemo(() => {
        if (!selectedAcademicYear) return [];
        return allEvents.filter(event => event.academic_year === selectedAcademicYear);
    }, [allEvents, selectedAcademicYear]);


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
            academic_year: selectedAcademicYear || academicYears[0],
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
        const startDate = new Date();
        const upcoming = filteredEvents
            .filter(e => new Date(e.date) >= startDate)
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
            .slice(0, 10);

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
                ) : <p className="text-sm text-muted-foreground p-2">No upcoming events for {selectedAcademicYear}.</p>}
            </div>
        );
    }, [filteredEvents, view, selectedAcademicYear]);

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
                <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-2 w-full sm:w-auto">
                    {academicYears.length > 0 && (
                      <div className="space-y-1.5">
                        <Label htmlFor="academic-year">Academic Year</Label>
                        <Select value={selectedAcademicYear} onValueChange={setSelectedAcademicYear}>
                            <SelectTrigger id="academic-year" className="w-full sm:w-[180px]">
                                <SelectValue placeholder="Select Year" />
                            </SelectTrigger>
                            <SelectContent>
                                {academicYears.map(year => (
                                    <SelectItem key={year} value={year}>{year}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                      </div>
                    )}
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
                            events={filteredEvents}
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
                <CardDescription>Upcoming events for {selectedAcademicYear}</CardDescription>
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
                    Create a new school event for the {selectedAcademicYear} academic year.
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
