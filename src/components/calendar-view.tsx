
"use client";

import { useState, useMemo, useCallback } from 'react';
import type { ScheduleEvent, Holiday } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { PlusCircle, Upload, Download, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { format, startOfMonth, endOfMonth, addMonths } from 'date-fns';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Switch } from "@/components/ui/switch"
import { DualCalendar } from './dual-calendar';
import { holidays as initialHolidays } from '@/lib/calendar-data';
import { toEthiopian, toGregorian, ET_MONTHS, getDaysInEthiopianMonth } from '@/lib/ethiopian-calendar-converter';

interface CalendarViewProps {
  initialEvents: ScheduleEvent[];
  isAdmin: boolean;
}

export function CalendarView({ initialEvents, isAdmin }: CalendarViewProps) {
  const [events, setEvents] = useState<ScheduleEvent[]>(initialEvents);
  const [holidays] = useState<Holiday[]>(initialHolidays);
  const [selectedDay, setSelectedDay] = useState<Date | undefined>(undefined);
  const [isAddEventDialogOpen, setAddEventDialogOpen] = useState(false);
  const [isUploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date(2025, 8, 11)); // Start of 2018 E.C.
  const [view, setView] = useState<'ethiopian' | 'gregorian'>('ethiopian');

  const allEvents = useMemo(() => [...events, ...holidays.map(h => ({
    id: h.name,
    title: h.name,
    date: h.date,
    type: 'holiday',
    description: h.amharic_name,
  } as ScheduleEvent))], [events, holidays]);
  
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
    
    setEvents([...events, newEvent]);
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
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };
  
  const UpcomingEvents = useMemo(() => {
    let startDate: Date;
    let endDate: Date;

    if (view === 'gregorian') {
      startDate = startOfMonth(currentDate);
      const nextMonth = addMonths(currentDate, 1);
      endDate = endOfMonth(nextMonth);
    } else {
      const etCurrent = toEthiopian(currentDate);
      
      // Start of the current Ethiopian month
      startDate = toGregorian(etCurrent.year, etCurrent.month, 1);
      
      // End of the next Ethiopian month
      let nextMonth = etCurrent.month + 1;
      let nextYear = etCurrent.year;
      if (nextMonth > 13) {
        nextMonth = 1;
        nextYear += 1;
      }
      const daysInNextMonth = getDaysInEthiopianMonth(nextYear, nextMonth);
      endDate = toGregorian(nextYear, nextMonth, daysInNextMonth);
    }

    const upcoming = allEvents
      .filter(e => e.date >= startDate && e.date <= endDate)
      .sort((a,b) => a.date.getTime() - b.date.getTime());

    return (
        <div className="space-y-4">
            {upcoming.length > 0 ? (
                upcoming.map((item) => {
                    let formattedDate: string;
                    if (view === 'ethiopian') {
                        const etDate = toEthiopian(item.date);
                        formattedDate = `${ET_MONTHS[etDate.month - 1]} ${etDate.day}, ${etDate.year}`;
                    } else {
                        formattedDate = format(item.date, 'MMM d, yyyy');
                    }

                    return (
                        <div key={item.id} className="flex items-start gap-3 p-2 rounded-md hover:bg-muted/50">
                          <div>
                            <p className="font-semibold text-sm">{item.title}</p>
                            <p className="text-xs text-muted-foreground">{formattedDate}</p>
                            <Badge variant={item.type === 'holiday' ? 'secondary' : 'default'} className="capitalize mt-1 text-xs">{item.type}</Badge>
                          </div>
                        </div>
                    );
                })
            ) : <p className="text-sm text-muted-foreground p-2">No events for this period.</p>}
        </div>
    );
  }, [allEvents, view, currentDate]);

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
                        <Label htmlFor="calendar-mode">{view === 'gregorian' ? 'Gregorian' : 'Ethiopian'}</Label>
                        <Switch
                            id="calendar-mode"
                            checked={view === 'gregorian'}
                            onCheckedChange={(checked) => setView(checked ? 'gregorian' : 'ethiopian')}
                        />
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
                    <DualCalendar 
                        view={view} 
                        currentDate={currentDate} 
                        events={allEvents} 
                        onDayClick={isAdmin ? handleDayClick : undefined}
                    />
                    <Button variant="outline" size="icon" onClick={handleNextMonth}>
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>
              </CardContent>
            </Card>
        </div>
        <aside>
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Events</CardTitle>
              <CardDescription>Events for current and next month.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 max-h-[60vh] overflow-y-auto">
              {UpcomingEvents}
            </CardContent>
          </Card>
        </aside>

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
    </div>
  );
}
