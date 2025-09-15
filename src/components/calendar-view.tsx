
"use client";

import { useState, useMemo } from 'react';
import { DayPicker, Matcher } from 'react-day-picker';
import { holidays as initialHolidays } from '@/lib/calendar-data';
import type { ScheduleEvent, Holiday } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { PlusCircle, Upload, Download } from 'lucide-react';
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
import { format, startOfMonth, endOfMonth, addMonths, isWithinInterval } from 'date-fns';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { EthiopianCalendar } from './ethiopian-calendar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface CalendarViewProps {
  initialEvents: ScheduleEvent[];
  isAdmin: boolean;
}

export function CalendarView({ initialEvents, isAdmin }: CalendarViewProps) {
  const [events, setEvents] = useState<ScheduleEvent[]>(initialEvents);
  const [schoolEvents, setSchoolEvents] = useState<ScheduleEvent[]>([]);
  const [holidays] = useState<Holiday[]>(initialHolidays);
  const [selectedDay, setSelectedDay] = useState<Date | undefined>(undefined);
  const [isAddEventDialogOpen, setAddEventDialogOpen] = useState(false);
  const [isUploadDialogOpen, setUploadDialogOpen] = useState(false);

  const allEvents = useMemo(() => [...events, ...schoolEvents, ...holidays.map(h => ({
    id: h.name,
    title: h.name,
    date: h.date,
    type: 'holiday',
    description: h.amharic_name,
  } as ScheduleEvent))], [events, schoolEvents, holidays]);

  const isSameDay = (d1: Date, d2: Date) => 
    d1.getDate() === d2.getDate() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getFullYear() === d2.getFullYear();

  const holidayMatcher: Matcher = (date) => holidays.some(h => isSameDay(h.date, date));
  const eventMatcher: Matcher = (date) => allEvents.some(e => e.type !== 'holiday' && isSameDay(e.date, date));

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

  const handleUploadCalendar = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const sampleUploadedEvent: ScheduleEvent = {
        id: `uploaded-${Date.now()}`,
        title: "Uploaded: Sports Day",
        description: "Annual school sports competition.",
        date: new Date(new Date().getFullYear(), new Date().getMonth(), 28),
        type: 'event',
    };
    setSchoolEvents([...schoolEvents, sampleUploadedEvent]);
    setUploadDialogOpen(false);
  };
  
  const DayContent = (props: { date: Date }) => {
    const holiday = holidays.find(h => isSameDay(h.date, props.date));
    const event = allEvents.find(e => e.type !== 'holiday' && isSameDay(e.date, props.date));

    return (
       <TooltipProvider delayDuration={0}>
          <Tooltip>
              <TooltipTrigger asChild>
                  <div className="relative w-full h-full flex items-center justify-center">
                      {format(props.date, 'd')}
                  </div>
              </TooltipTrigger>
              <TooltipContent>
                  {holiday ? (
                    <>
                      <p className="font-semibold">{holiday.name}</p>
                      <p className="text-sm text-muted-foreground">{holiday.amharic_name}</p>
                    </>
                  ) : event ? (
                     <>
                      <p className="font-semibold">{event.title}</p>
                      {event.description && <p className="text-sm text-muted-foreground">{event.description}</p>}
                    </>
                  ) : (
                    <p>{format(props.date, 'PPP')}</p>
                  )}
              </TooltipContent>
          </Tooltip>
      </TooltipProvider>
    );
  };
  
  const getEventsForMonth = (date: Date) => {
    const monthStart = startOfMonth(date);
    const monthEnd = endOfMonth(date);
    
    return allEvents
      .filter(e => isWithinInterval(e.date, { start: monthStart, end: monthEnd }))
      .sort((a,b) => a.date.getTime() - b.date.getTime());
  }

  const today = new Date();
  const currentMonthEvents = getEventsForMonth(today);
  const nextMonthEvents = getEventsForMonth(addMonths(today, 1));

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Tabs defaultValue="ethiopian">
            <Card>
              <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <CardTitle>School & Holiday Calendar</CardTitle>
                  <CardDescription>
                    {isAdmin ? 'Click on a date to add a new event.' : 'View all official holidays and school events.'}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <TabsList>
                    <TabsTrigger value="ethiopian">Ethiopian</TabsTrigger>
                    <TabsTrigger value="gregorian">Gregorian</TabsTrigger>
                  </TabsList>
                  {isAdmin && (
                    <Button variant="outline" size="sm" onClick={() => setUploadDialogOpen(true)}>
                      <Upload className="mr-2 h-4 w-4" />
                      Upload
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent className="p-2 sm:p-4">
                 <TabsContent value="ethiopian">
                   <EthiopianCalendar 
                      events={allEvents}
                      onDayClick={isAdmin ? handleDayClick : undefined}
                   />
                </TabsContent>
                <TabsContent value="gregorian">
                  <DayPicker
                    mode="single"
                    onDayClick={isAdmin ? handleDayClick : undefined}
                    modifiers={{ holiday: holidayMatcher, event: eventMatcher }}
                    modifiersClassNames={{
                      holiday: 'bg-green-100 text-green-800 font-bold rounded-full',
                      event: 'bg-primary/20 text-primary font-bold rounded-full',
                      selected: 'bg-primary text-primary-foreground',
                      today: 'bg-accent text-accent-foreground',
                    }}
                    components={{ DayContent }}
                    className="w-full"
                    showOutsideDays
                    fixedWeeks
                  />
                </TabsContent>
              </CardContent>
            </Card>
          </Tabs>
        </div>
        <aside>
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Events</CardTitle>
              <CardDescription>A list of holidays and school events.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 max-h-[60vh] overflow-y-auto">
              <div>
                <h4 className="font-semibold mb-2">{format(today, 'MMMM yyyy')}</h4>
                {currentMonthEvents.length > 0 ? (
                  currentMonthEvents.map((item, index) => (
                    <div key={`cur-${index}`} className="flex items-start gap-3 p-2 rounded-md hover:bg-muted/50">
                      <div className="font-bold text-center w-8">{format(item.date, 'd')}</div>
                      <div>
                        <p className="font-semibold text-sm">{item.title}</p>
                        <Badge variant={item.type === 'holiday' ? 'secondary' : 'default'} className="capitalize mt-1 text-xs">{item.type}</Badge>
                      </div>
                    </div>
                  ))
                ) : <p className="text-sm text-muted-foreground p-2">No events this month.</p>}
              </div>

              <Separator />

              <div>
                <h4 className="font-semibold mb-2">{format(addMonths(today, 1), 'MMMM yyyy')}</h4>
                {nextMonthEvents.length > 0 ? (
                  nextMonthEvents.map((item, index) => (
                    <div key={`next-${index}`} className="flex items-start gap-3 p-2 rounded-md hover:bg-muted/50">
                      <div className="font-bold text-center w-8">{format(item.date, 'd')}</div>
                      <div>
                        <p className="font-semibold text-sm">{item.title}</p>
                        <Badge variant={item.type === 'holiday' ? 'secondary' : 'default'} className="capitalize mt-1 text-xs">{item.type}</Badge>
                      </div>
                    </div>
                  ))
                ) : <p className="text-sm text-muted-foreground p-2">No events next month.</p>}
              </div>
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
                 <form onSubmit={handleUploadCalendar}>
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
