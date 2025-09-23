'use client';

import { useState, useMemo, useCallback } from 'react';
import { format, startOfMonth, endOfMonth, addMonths, addDays, getDaysInMonth, isSameDay, isToday } from 'date-fns';
import { PlusCircle, Upload, Download, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import type { Holiday, ScheduleEvent } from '@/lib/types';
import { holidays as initialHolidays } from '@/lib/calendar-data';

// --- MOCK ETHIOPIAN CALENDAR UTILITIES ---
const ET_MONTHS = ["መስከረም", "ጥቅምት", "ኅዳር", "ታህሣሥ", "ጥር", "የካቲት", "መጋቢት", "ሚያዝያ", "ግንቦት", "ሰኔ", "ሐምሌ", "ነሐሴ", "ጳጉሜ"];
const ET_WEEKDAYS = ["ሰኞ", "ማክሰኞ", "ረቡዕ", "ሐሙስ", "አርብ", "ቅዳሜ", "እሁድ"];
const GREG_WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const toEthiopian = (gregorianDate: Date) => {
    // Simplified conversion placeholder
    let year = gregorianDate.getFullYear() - 8;
    if (gregorianDate.getMonth() < 8 || (gregorianDate.getMonth() === 8 && gregorianDate.getDate() < 11)) {
        year = gregorianDate.getFullYear() - 8;
    } else {
        year = gregorianDate.getFullYear() - 7;
    }
    return { year: year, month: (gregorianDate.getMonth() + 4) % 13 + 1, day: gregorianDate.getDate() };
};

const toGregorian = (etYear: number, etMonth: number, etDay: number) => {
    // Simplified conversion placeholder
    const gregYear = etYear + 7;
    return new Date(gregYear, (etMonth + 7) % 12, etDay);
};

const getDaysInEthiopianMonth = (year: number, month: number) => {
  if (month === 13) {
    return (year % 4 === 3) ? 6 : 5; // Ethiopian leap year rule for Pagume
  }
  return 30;
};

// --- Calendar Component ---
interface CalendarViewProps {
    initialEvents: ScheduleEvent[];
    isAdmin: boolean;
}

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

        // Add empty cells for days before the first day of the month
        for (let i = 0; i < firstDayIndex; i++) {
            calendarDays.push(<div key={`empty-${i}`} className="h-10 w-10 flex items-center justify-center"></div>);
        }

        // Add cells for each day of the month
        for (let i = 1; i <= daysInMonth; i++) {
            const dayDate = view === 'ethiopian' 
                ? toGregorian(toEthiopian(currentDate).year, toEthiopian(currentDate).month, i)
                : addDays(startDate, i - 1);
                
            const dayEvents = events.filter(e => isSameDay(e.date, dayDate));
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


export function CalendarView({ initialEvents, isAdmin }: CalendarViewProps) {
    const [events, setEvents] = useState<ScheduleEvent[]>(initialEvents);
    const [selectedDay, setSelectedDay] = useState<Date | undefined>(undefined);
    const [isAddEventDialogOpen, setAddEventDialogOpen] = useState(false);
    const [isUploadDialogOpen, setUploadDialogOpen] = useState(false);
    const [currentDate, setCurrentDate] = useState(new Date(2025, 8, 11)); // Start of 2018 E.C.
    const [view, setView] = useState('ethiopian');

    const allEvents = useMemo(() => [...events, ...initialHolidays.map(h => ({
        id: h.name,
        title: h.name,
        date: h.date,
        type: 'holiday',
        description: h.amharic_name,
    } as const))], [events]);

    const handleDayClick = (day: Date) => {
        if (isAdmin) {
            setSelectedDay(day);
            setAddEventDialogOpen(true);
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

        setEvents(prev => [...prev, newEvent]);
        form.reset();
        setAddEventDialogOpen(false);
        setSelectedDay(undefined);
    };

    const handleDownloadTemplate = () => {
        const csvHeader = "Event Title,Date (YYYY-MM-DD),Description\n";
        const csvExample = "Mid-Term Exams Begin,2025-10-15,Exams for all grades will start.\n";
        const csvContent = csvHeader + csvExample;
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.href = url;
        link.setAttribute("download", "school_calendar_template.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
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

        const upcoming = allEvents
            .filter(e => e.date >= startDate && e.date <= endDate)
            .sort((a, b) => a.date.getTime() - b.date.getTime());

        return (
            <div className="space-y-4">
                {upcoming.length > 0 ? (
                    upcoming.map((item) => {
                        let formattedDate;
                        if (view === 'ethiopian') {
                            const etDate = toEthiopian(item.date);
                            formattedDate = `${ET_MONTHS[etDate.month - 1]} ${etDate.day}, ${etDate.year}`;
                        } else {
                            formattedDate = format(item.date, 'MMM d, yyyy');
                        }

                        return (
                            <div key={item.id} className="flex items-start gap-3 p-2 rounded-md hover:bg-muted/50">
                                <div className="flex-shrink-0">
                                    <Badge variant={item.type === 'holiday' ? 'secondary' : 'default'} className="capitalize mt-1 text-xs">{item.type}</Badge>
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
    }, [allEvents, view, currentDate]);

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
                  {isAdmin && (
                    <Button variant="outline" size="sm" onClick={() => setUploadDialogOpen(true)}>
                      <Upload className="mr-2 h-4 w-4" />
                      Upload
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="p-2 sm:p-4">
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
                    events={allEvents}
                    onDayClick={isAdmin ? handleDayClick : undefined}
                />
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
                {UpcomingEvents}
              </CardContent>
            </Card>
          </aside>
        </div>

        {isAdmin && (
            <>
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
                      <Button type="submit">
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Add Event
                      </Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>

              <Dialog open={isUploadDialogOpen} onOpenChange={setUploadDialogOpen}>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Upload School Calendar</DialogTitle>
                    <DialogDescription>
                      Upload a CSV file to add multiple school-specific events at once.
                    </DialogDescription>
                  </DialogHeader>
                   <form>
                     <div className="grid gap-4 py-4">
                       <div className="flex flex-col gap-2 p-4 rounded-lg border bg-muted/50">
                         <p className="text-sm text-muted-foreground">
                            Use our template to ensure your file is in the correct format. It should have columns for: <strong>Event Title</strong>, <strong>Date (YYYY-MM-DD)</strong>, and <strong>Description</strong>.
                         </p>
                         <Button type="button" variant="secondary" onClick={handleDownloadTemplate}>
                            <Download className="mr-2 h-4 w-4"/>
                            Download Template
                         </Button>
                       </div>
                       <div className="grid w-full max-w-sm items-center gap-1.5 pt-4">
                       <Label htmlFor="calendar-file">Calendar File</Label>
                       <Input id="calendar-file" type="file" accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel" />
                       </div>
                     </div>
                     <DialogFooter>
                       <Button type="submit">Upload and Add Events</Button>
                     </DialogFooter>
                   </form>
                </DialogContent>
              </Dialog>
            </>
          )}
      </div>
    );
}