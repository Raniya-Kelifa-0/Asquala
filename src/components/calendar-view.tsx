
"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import timeGridPlugin from "@fullcalendar/timegrid";
import listPlugin from "@fullcalendar/list";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import type { CalendarEvent as ApiEvent, Holiday } from "@/lib/types";
import { DualCalendar } from "./dual-calendar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { holidays } from "@/lib/calendar-data";
import { Skeleton } from "./ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "./ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Loader2, AlertTriangle, Info, Clock, Tag, Users } from "lucide-react";
import { cn } from "@/lib/utils";

interface FullCalendarEvent {
  id: string;
  title: string;
  description?: string;
  start: string;
  end?: string;
  allDay: boolean;
  color: string;
  extendedProps: {
    type: string;
    audience?: string;
    academicYear?: string;
  };
}

const getEventColor = (type: string) => {
  switch (type) {
    case "exam":
      return "hsl(var(--destructive))";
    case "holiday":
      return "hsl(var(--chart-3))";
    case "school_event":
      return "hsl(var(--primary))";
    default:
      return "hsl(var(--secondary))";
  }
};

export function CalendarView({ isAdmin = false }: { isAdmin?: boolean }) {
  const [apiEvents, setApiEvents] = useState<ApiEvent[]>([]);
  const [calendarEvents, setCalendarEvents] = useState<FullCalendarEvent[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<FullCalendarEvent | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const isMobile = useIsMobile();

  const [newEvent, setNewEvent] = useState({
    title: "",
    description: "",
    start: "",
    end: "",
    is_all_day: false,
    type: "school_event",
    audience: "all",
  });
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const fetchEvents = async (signal: AbortSignal) => {
    setIsLoading(true);
    setError(null);
    const token = localStorage.getItem("authToken");
    if (!token) {
      toast({ title: "Authentication Error", description: "You are not logged in.", variant: "destructive" });
      router.push(isAdmin ? "/login/admin" : "/login");
      return;
    }

    try {
      const response = await fetch("/api/events", {
        headers: { Authorization: `Bearer ${token}` },
        signal,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: "Failed to fetch events" }));
        throw new Error(errorData.error || "An unknown error occurred");
      }

      const data: ApiEvent[] = await response.json();
      setApiEvents(data);

    } catch (err: any) {
      if (err.name !== 'AbortError') {
        console.error("Error fetching events:", err);
        setError(err.message);
      }
    } finally {
      setIsLoading(false);
    }
  };
  
  useEffect(() => {
    const controller = new AbortController();
    fetchEvents(controller.signal);
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const mappedApiEvents: FullCalendarEvent[] = apiEvents.map((event) => ({
      id: event.id,
      title: event.title,
      description: event.description || undefined,
      start: event.start_date,
      end: event.end_date || undefined,
      allDay: event.is_all_day,
      color: getEventColor(event.type),
      extendedProps: {
        type: event.type,
        audience: event.audience,
        academicYear: event.academic_year,
      },
    }));

    const holidayEvents: FullCalendarEvent[] = holidays.map(holiday => ({
        id: holiday.name,
        title: holiday.name,
        start: holiday.date.toISOString(),
        allDay: true,
        color: getEventColor('holiday'),
        description: holiday.amharic_name,
        extendedProps: { type: 'holiday' }
    }));
    
    setCalendarEvents([...mappedApiEvents, ...holidayEvents]);

  }, [apiEvents]);

  const handleEventClick = (clickInfo: any) => {
    const clickedEvent = calendarEvents.find((event) => event.id === clickInfo.event.id);
    if (clickedEvent) {
      setSelectedEvent(clickedEvent);
    }
  };

  const handleDateSelect = (selectInfo: any) => {
    if (!isAdmin) return;
    setNewEvent({
      title: "",
      description: "",
      start: selectInfo.startStr,
      end: selectInfo.endStr,
      is_all_day: selectInfo.allDay,
      type: "school_event",
      audience: "all",
    });
    setIsDialogOpen(true);
  };

  const handleAddEvent = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const token = localStorage.getItem("authToken");
    if (!token) return;

    const payload = {
        ...newEvent,
        start_date: newEvent.start,
        end_date: newEvent.end,
    };

    try {
      const response = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(await response.text());
      }
      toast({ title: "Event Added", description: "The new event was successfully added." });
      setIsDialogOpen(false);
      fetchEvents(new AbortController().signal);
    } catch (error: any) {
      toast({ title: "Error adding event", description: error.message, variant: "destructive" });
    }
  };
  
  const allDualCalendarEvents = useMemo(() => {
     const scheduleEventsForDualCalendar = apiEvents.map(e => ({
        id: e.id,
        title: e.title,
        date: new Date(e.start_date),
        type: e.type as any,
        description: e.description || undefined,
      }));

      const holidayEventsForDualCalendar = holidays.map(h => ({
        id: h.name,
        title: h.name,
        date: h.date,
        type: 'holiday' as const,
        description: h.amharic_name
      }));
      return [...scheduleEventsForDualCalendar, ...holidayEventsForDualCalendar];
  }, [apiEvents]);

  const headerToolbarOptions = isMobile
    ? { left: 'prev,next', center: 'title', right: 'listWeek,dayGridMonth' }
    : { left: 'prev,next today', center: 'title', right: 'dayGridMonth,timeGridWeek,timeGridDay,listWeek' };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-4">
          <Skeleton className="h-[70vh] w-full" />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="flex flex-col items-center justify-center p-8 text-center h-[70vh]">
        <AlertTriangle className="h-12 w-12 text-destructive mb-4" />
        <h2 className="text-xl font-semibold text-destructive">Failed to load calendar</h2>
        <p className="text-muted-foreground mt-2">{error}</p>
        <Button onClick={() => fetchEvents(new AbortController().signal)} className="mt-4">
          Try Again
        </Button>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-4">
        <Tabs defaultValue="gregorian">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="gregorian">Gregorian Calendar</TabsTrigger>
            <TabsTrigger value="ethiopian">Ethiopian Calendar</TabsTrigger>
          </TabsList>
          <TabsContent value="gregorian" className="mt-6">
            <FullCalendar
              key={isMobile ? 'mobile' : 'desktop'}
              plugins={[dayGridPlugin, interactionPlugin, timeGridPlugin, listPlugin]}
              initialView={isMobile ? "listWeek" : "dayGridMonth"}
              selectable={isAdmin}
              editable={isAdmin}
              events={calendarEvents}
              eventClick={handleEventClick}
              select={handleDateSelect}
              headerToolbar={headerToolbarOptions}
              height="auto"
              contentHeight="auto"
              aspectRatio={isMobile ? 1.2 : 1.8}
            />
          </TabsContent>
          <TabsContent value="ethiopian" className="mt-6">
            <DualCalendar
              events={allDualCalendarEvents}
            />
          </TabsContent>

          {selectedEvent && (
            <Dialog open={!!selectedEvent} onOpenChange={() => setSelectedEvent(null)}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-3">
                    <span className="h-4 w-4 rounded-full" style={{ backgroundColor: selectedEvent.color }} />
                    {selectedEvent.title}
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4 text-sm">
                  {selectedEvent.description && (
                    <div className="flex items-start gap-3">
                      <Info className="h-4 w-4 mt-1 text-muted-foreground flex-shrink-0"/>
                      <p>{selectedEvent.description}</p>
                    </div>
                  )}
                  <div className="flex items-start gap-3">
                    <Clock className="h-4 w-4 mt-1 text-muted-foreground flex-shrink-0"/>
                    <p>
                        <strong>Start:</strong> {format(new Date(selectedEvent.start), 'PPP p')}
                        {selectedEvent.end && <> <br/> <strong>End:</strong> {format(new Date(selectedEvent.end), 'PPP p')}</>}
                    </p>
                  </div>
                   <div className="flex items-start gap-3">
                    <Tag className="h-4 w-4 mt-1 text-muted-foreground flex-shrink-0"/>
                    <p className="capitalize">{selectedEvent.extendedProps.type.replace(/_/g, ' ')}</p>
                  </div>
                   {selectedEvent.extendedProps.audience && <div className="flex items-start gap-3">
                    <Users className="h-4 w-4 mt-1 text-muted-foreground flex-shrink-0"/>
                    <p className="capitalize">{selectedEvent.extendedProps.audience}</p>
                  </div>}
                </div>
              </DialogContent>
            </Dialog>
          )}

          {isAdmin && (
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Event</DialogTitle>
                  <DialogDescription>Fill in the details for the new event.</DialogDescription>
                </DialogHeader>
                <form onSubmit={handleAddEvent}>
                  <div className="space-y-4 py-4">
                    <div>
                      <Label htmlFor="title">Title</Label>
                      <Input id="title" value={newEvent.title} onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })} required />
                    </div>
                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Textarea id="description" value={newEvent.description} onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}/>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="start">Start Date & Time</Label>
                            <Input id="start" type="datetime-local" value={newEvent.start} onChange={(e) => setNewEvent({ ...newEvent, start: e.target.value })} required/>
                        </div>
                        <div>
                            <Label htmlFor="end">End Date & Time</Label>
                            <Input id="end" type="datetime-local" value={newEvent.end} onChange={(e) => setNewEvent({ ...newEvent, end: e.target.value })}/>
                        </div>
                    </div>
                     <div className="grid grid-cols-2 gap-4">
                        <div className="flex items-center space-x-2 pt-4">
                            <Checkbox id="is_all_day" checked={newEvent.is_all_day} onCheckedChange={(checked) => setNewEvent({ ...newEvent, is_all_day: Boolean(checked) })}/>
                            <Label htmlFor="is_all_day">All Day Event</Label>
                        </div>
                        <div>
                            <Label htmlFor="type">Event Type</Label>
                            <Select value={newEvent.type} onValueChange={(value) => setNewEvent({ ...newEvent, type: value })}>
                                <SelectTrigger>
                                <SelectValue placeholder="Select type" />
                                </SelectTrigger>
                                <SelectContent>
                                <SelectItem value="school_event">School Event</SelectItem>
                                <SelectItem value="exam">Exam</SelectItem>
                                <SelectItem value="holiday">Holiday</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
                    <Button type="submit">Add Event</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          )}
        </Tabs>
      </CardContent>
    </Card>
  );
}
