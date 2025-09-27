
"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import timeGridPlugin from "@fullcalendar/timegrid";
import listPlugin from "@fullcalendar/list";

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
import type { CalendarEvent as ApiEvent } from "@/lib/types";
import { DualCalendar } from "./dual-calendar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { holidays } from "@/lib/calendar-data";
import { Skeleton } from "./ui/skeleton";

interface FullCalendarEvent {
  id: string;
  title: string;
  description?: string;
  start: string;
  end?: string;
  allDay: boolean;
  extendedProps: {
    type: string;
    audience: string;
    academicYear: string;
  };
}

export function CalendarView({ isAdmin = false }: { isAdmin?: boolean }) {
  const [apiEvents, setApiEvents] = useState<ApiEvent[]>([]);
  const [calendarEvents, setCalendarEvents] = useState<FullCalendarEvent[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<FullCalendarEvent | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [newEvent, setNewEvent] = useState({
    title: "",
    description: "",
    start: "",
    end: "",
    is_all_day: false,
    type: "school_event",
    audience: 'all',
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

      if (response.status === 401) {
        toast({ title: "Session Expired", description: "Please log in again.", variant: "destructive" });
        localStorage.removeItem("authToken");
        router.push(isAdmin ? "/login/admin" : "/login");
        return;
      }
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: "Failed to fetch events" }));
        throw new Error(errorData.error);
      }

      const data: ApiEvent[] = await response.json();
      setApiEvents(data);

      const mappedEvents: FullCalendarEvent[] = data.map((event) => ({
        id: event.id,
        title: event.title,
        description: event.description || undefined,
        start: event.start_date,
        end: event.end_date || undefined,
        allDay: event.is_all_day,
        extendedProps: {
          type: event.type,
          audience: event.audience,
          academicYear: event.academic_year,
        },
      }));
      setCalendarEvents(mappedEvents);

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

  const handleAddEvent = async () => {
    const token = localStorage.getItem("authToken");
    try {
      const response = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(newEvent),
      });

      if (response.status === 401) {
        toast({ title: "Session Expired", description: "Please log in again.", variant: "destructive" });
        localStorage.removeItem("authToken");
        router.push(isAdmin ? "/login/admin" : "/login");
        return;
      }
      if (!response.ok) {
        throw new Error(await response.text());
      }
      toast({ title: "Event Added", description: "The new event was successfully added." });
      setIsDialogOpen(false);
      const controller = new AbortController();
      fetchEvents(controller.signal);
    } catch (error: any) {
      toast({ title: "Error adding event", description: error.message, variant: "destructive" });
    }
  };

  const scheduleEventsForDualCalendar = apiEvents.map(e => ({
    id: e.id,
    title: e.title,
    date: new Date(e.start_date),
    type: e.type as any,
    description: e.description || undefined,
  }));

  const holidayEvents = holidays.map(h => ({
    id: h.name,
    title: h.name,
    date: h.date,
    type: 'holiday' as const,
    description: h.amharic_name
  }));

  const allDualCalendarEvents = [...scheduleEventsForDualCalendar, ...holidayEvents];

  return (
    <Tabs defaultValue="gregorian">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="gregorian">Gregorian Calendar</TabsTrigger>
        <TabsTrigger value="ethiopian">Ethiopian Calendar</TabsTrigger>
      </TabsList>
      <TabsContent value="gregorian" className="mt-6">
        {isLoading && <Skeleton className="h-[600px] w-full" />}
        {error && <div className="text-destructive text-center p-4">Error: {error}</div>}
        {!isLoading && !error && (
            <FullCalendar
            plugins={[dayGridPlugin, interactionPlugin, timeGridPlugin, listPlugin]}
            initialView="dayGridMonth"
            selectable={isAdmin}
            editable={isAdmin}
            events={calendarEvents}
            eventClick={handleEventClick}
            select={handleDateSelect}
            headerToolbar={{
              left: "prev,next today",
              center: "title",
              right: "dayGridMonth,timeGridWeek,timeGridDay,listWeek",
            }}
          />
        )}
      </TabsContent>
      <TabsContent value="ethiopian" className="mt-6">
        <DualCalendar
            view="ethiopian"
            initialDate={new Date()}
            events={allDualCalendarEvents}
        />
      </TabsContent>

      {selectedEvent && (
        <Dialog open={!!selectedEvent} onOpenChange={() => setSelectedEvent(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{selectedEvent.title}</DialogTitle>
              <DialogDescription>{selectedEvent.description}</DialogDescription>
            </DialogHeader>
            <p><strong>Start:</strong> {new Date(selectedEvent.start).toLocaleString()}</p>
            {selectedEvent.end && <p><strong>End:</strong> {new Date(selectedEvent.end).toLocaleString()}</p>}
            <p><strong>Type:</strong> {selectedEvent.extendedProps.type}</p>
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
            <div className="space-y-4">
              <div>
                <Label>Title</Label>
                <Input value={newEvent.title} onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })} />
              </div>
              <div>
                <Label>Description</Label>
                <Textarea value={newEvent.description} onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}/>
              </div>
              <div>
                <Label>Start</Label>
                <Input type="datetime-local" value={newEvent.start} onChange={(e) => setNewEvent({ ...newEvent, start: e.target.value })}/>
              </div>
              <div>
                <Label>End</Label>
                <Input type="datetime-local" value={newEvent.end} onChange={(e) => setNewEvent({ ...newEvent, end: e.target.value })}/>
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleAddEvent}>Add Event</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </Tabs>
  );
}
