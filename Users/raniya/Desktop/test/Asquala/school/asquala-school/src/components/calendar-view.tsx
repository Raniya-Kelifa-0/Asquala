
'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { format, startOfMonth, endOfMonth, addMonths, addDays, getDaysInMonth, isSameDay, isToday } from 'date-fns';
import { PlusCircle, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import type { ScheduleEvent } from '@/lib/types';
import { toEthiopian, toGregorian, getDaysInEthiopianMonth, ET_MONTHS, ET_WEEKDAYS } from '@/lib/ethiopian-calendar-converter';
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

const DualCalendar = ({ 
    view, 
    currentDate, 
    events, 
    onDayClick 
}: { 
    view: string; 
    currentDate: Date; 
    events: ScheduleEvent[]; 
    onDayClick?: (day: Date) => void; 
}) => {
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

        const firstDayIndex = (startDate.getDay() + 6) % 7;
        const calendarDays = [];

        // Empty days for alignment
        for (let i = 0; i < firstDayIndex; i++) {
            calendarDays.push(<div key={`empty-${i}`} className="h-10 w-10 flex items-center justify-center"></div>);
        }

        // Actual days of the month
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
                        onDayClick ? 'hover:bg-accent hover:scale-105' : 'cursor-default'
                    } ${
                        isTodayHighlight 
                            ? 'bg-primary text-primary-foreground font-bold shadow-md' 
                            : isEventDay 
                                ? 'bg-blue-100 dark:bg-blue-800 border border-blue-300 dark:border-blue-600' 
                                : 'border border-transparent'
                    }`}
                >
                    <span className="text-sm font-medium">{i}</span>
                    {isEventDay && (
                        <div className="absolute bottom-1 right-1 h-2 w-2 bg-red-500 rounded-full"></div>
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
                    <div key={day} className="h-10 w-10 flex items-center justify-center font-semibold text-xs">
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
    const [currentDate, setCurrentDate] = useState(new Date(2025, 8, 11));
    const [view, setView] = useState<'ethiopian' | 'gregorian'>('ethiopian');
    const { toast } = useToast();

    const fetchEvents = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        
        try {
            const token = localStorage.getItem('authToken');
            if (!token) {
              throw new Error('Authentication token not found. Please log in again.');
            }
            
            const response = await fetch(`/api/events`, {
                headers: { 
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.status === 401) {
                localStorage.removeItem('authToken');
                throw new Error('Session expired. Please log in again.');
            }

            if (!response.ok) {
                let errorData;
                try {
                  errorData = await response.json();
                } catch (e) {
                  const errorText = await response.text();
                  if (errorText.toLowerCase().includes('html')) {
                    throw new Error(`The API returned an HTML error page instead of JSON. This often means the API endpoint is not found or there's a server-side configuration issue. Status: ${response.status}`);
                  }
                  errorData = { error: errorText };
                }
                throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
            }

            const data: any[] = await response.json();
            const formattedEvents = data.map(event => ({
                ...event,
                date: new Date(event.start_date),
            }));
            
            setAllEvents(formattedEvents);

            // Extract academic years
            const years = [...new Set(data.map(event => event.academic_year))]
                .filter(year => year) // Remove empty strings
                .sort()
                .reverse();
            
            setAcademicYears(years);
            if (years.length > 0 && !selectedAcademicYear) {
                setSelectedAcademicYear(years[0]);
            }

        } catch (err: any) {
            console.error('Error fetching events:', err);
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    }, [toast]);


    useEffect(() => {
        fetchEvents();
    }, [fetchEvents]);

    const filteredEvents = useMemo(() => {
        if (!selectedAcademicYear) return [];
        return allEvents.filter(event => event.academic_year === selectedAcademicYear);
    }, [allEvents, selectedAcademicYear]);

    const handleDayClick = useCallback((day: Date) => {
        if (isAdmin) {
            setSelectedDay(day);
            setAddEventDialogOpen(true);
        }
    }, [isAdmin]);

    const handleAddEvent = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (!selectedDay) return;
        
        setIsSubmitting(true);

        const form = event.currentTarget;
        const formData = new FormData(form);
        const title = formData.get("title") as string;
        const description = formData.get("description") as string;

        try {
            const token = localStorage.getItem('authToken');
            if (!token) {
              throw new Error('Authentication token not found. Please log in again.');
            }
            
            const newEventPayload = {
                title: title.trim(),
                description: description.trim(),
                start_date: selectedDay.toISOString().split('T')[0], // YYYY-MM-DD format
                type: 'school_event',
                academic_year: selectedAcademicYear || academicYears[0],
            };

            const response = await fetch(`/api/events`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                },
                body: JSON.stringify(newEventPayload),
            });

            if (response.status === 401) {
                localStorage.removeItem('authToken');
                throw new Error('Session expired. Please log in again.');
            }

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ error: 'Failed to parse error response' }));
                throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
            }

            await fetchEvents(); // Refresh events
            toast({ 
                title: "Event Added!", 
                description: `"${title}" has been added to the calendar.` 
            });
            
            form.reset();
            setAddEventDialogOpen(false);
            setSelectedDay(undefined);
            
        } catch (err: any) {
            console.error('Error adding event:', err);
            toast({
                title: "Error",
                description: `Could not add event: ${err.message}`,
                variant: "destructive"
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handlePrevMonth = useCallback(() => {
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
    }, [view, currentDate]);

    const handleNextMonth = useCallback(() => {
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
    }, [view, currentDate]);

    const UpcomingEvents = useMemo(() => {
        const startDate = new Date();
        startDate.setHours(0, 0, 0, 0); // Start of today
        
        const upcoming = filteredEvents
            .filter(e => {
                const eventDate = new Date(e.date);
                eventDate.setHours(0, 0, 0, 0);
                return eventDate >= startDate;
            })
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
            .slice(0, 10);

        return (
            <div className="space-y-3">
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
                            <div key={item.id} className="flex items-start gap-3 p-3 rounded-lg border border-border hover:bg-muted/50 transition-colors">
                                <div className="flex-shrink-0">
                                    <Badge 
                                        variant={item.type === 'holiday' ? 'secondary' : 'default'} 
                                        className="capitalize text-xs"
                                    >
                                        {item.type.replace('_', ' ')}
                                    </Badge>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-sm truncate">{item.title}</p>
                                    <p className="text-xs text-muted-foreground mt-1">{formattedDate}</p>
                                    {item.description && (
                                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                                            {item.description}
                                        </p>
                                    )}
                                </div>
                            </div>
                        );
                    })
                ) : (
                    <p className="text-sm text-muted-foreground text-center p-4">
                        No upcoming events for {selectedAcademicYear}.
                    </p>
                )}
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

    if (error && error.includes('Authentication')) {
        return (
            <div className="flex items-center justify-center min-h-96">
                <Card className="w-full max-w-md">
                    <CardContent className="pt-6 text-center">
                        <div className="text-destructive mb-4">
                            <p className="font-semibold">Authentication Required</p>
                            <p className="text-sm mt-2">{error}</p>
                        </div>
                        <Button onClick={() => window.location.href = '/login'}>
                            Go to Login
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Calendar Section */}
                <div className="lg:col-span-2">
                    <Card>
                        <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                            <div>
                                <CardTitle>School & Holiday Calendar</CardTitle>
                                <CardDescription>
                                    {isAdmin 
                                        ? 'Click on a date to add a new event.' 
                                        : 'View all official holidays and school events.'
                                    }
                                </CardDescription>
                            </div>
                            
                            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto">
                                {academicYears.length > 0 && (
                                    <div className="space-y-1.5">
                                        <Label htmlFor="academic-year" className="text-sm">Academic Year</Label>
                                        <Select 
                                            value={selectedAcademicYear} 
                                            onValueChange={setSelectedAcademicYear}
                                        >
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
                                
                                <div className="flex items-center space-x-2 pt-2">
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
                            {isLoading ? (
                                <CalendarSkeleton />
                            ) : error ? (
                                <div className="text-center text-destructive p-8">
                                    <p>Error loading calendar: {error}</p>
                                    <Button 
                                        variant="outline" 
                                        className="mt-4"
                                        onClick={fetchEvents}
                                    >
                                        Retry
                                    </Button>
                                </div>
                            ) : (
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
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Upcoming Events Sidebar */}
                <aside>
                    <Card>
                        <CardHeader>
                            <CardTitle>Upcoming Events</CardTitle>
                            <CardDescription>
                                Events for {selectedAcademicYear || 'selected year'}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="max-h-[60vh] overflow-y-auto">
                            {isLoading ? (
                                <div className="space-y-4">
                                    {[...Array(4)].map((_, i) => (
                                        <Skeleton key={i} className="h-16 w-full" />
                                    ))}
                                </div>
                            ) : (
                                UpcomingEvents
                            )}
                        </CardContent>
                    </Card>
                </aside>
            </div>

            {/* Add Event Dialog */}
            {isAdmin && (
                <Dialog open={isAddEventDialogOpen} onOpenChange={setAddEventDialogOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>
                                Add Event for {selectedDay && format(selectedDay, 'PPP')}
                            </DialogTitle>
                            <DialogDescription>
                                Create a new school event for the {selectedAcademicYear} academic year.
                            </DialogDescription>
                        </DialogHeader>
                        
                        <form onSubmit={handleAddEvent}>
                            <div className="grid gap-4 py-4">
                                <div className="space-y-2">
                                    <Label htmlFor="title">Event Title *</Label>
                                    <Input 
                                        id="title" 
                                        name="title" 
                                        placeholder="e.g., Parent-Teacher Conference" 
                                        required 
                                        minLength={2}
                                        maxLength={100}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="description">Description (Optional)</Label>
                                    <Textarea 
                                        id="description" 
                                        name="description" 
                                        placeholder="Add more details here..." 
                                        rows={3}
                                        maxLength={500}
                                    />
                                </div>
                            </div>
                            <DialogFooter>
                                <Button 
                                    type="button" 
                                    variant="outline" 
                                    onClick={() => setAddEventDialogOpen(false)}
                                >
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={isSubmitting}>
                                    {isSubmitting ? (
                                        <>
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                            Adding...
                                        </>
                                    ) : (
                                        <>
                                            <PlusCircle className="mr-2 h-4 w-4" />
                                            Add Event
                                        </>
                                    )}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            )}
        </div>
    );
}

    