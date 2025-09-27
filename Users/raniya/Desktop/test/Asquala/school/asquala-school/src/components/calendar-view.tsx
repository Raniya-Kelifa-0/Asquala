
"use client";

import React, { useState, useEffect } from "react";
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
import { useRouter } from "next/navigation";
import { Skeleton } from "./ui/skeleton";
import { Switch } from "./ui/switch";
import { DualCalendar } from "./dual-calendar";
import type { ApiEvent, CalendarEventType } from "@/lib/types";

const CalendarSkeleton = () => (
    <div className="space-y-4">
      <div className="flex justify-between">
        <div className="flex gap-2">
            <Skeleton className="h-10 w-20" />
            <Skeleton className="h-10 w-20" />
        </div>
        <Skeleton className="h-10 w-48" />
        <div className="flex gap-2">
            <Skeleton className="h-10 w-24" />
            <Skeleton className="h-10 w-24" />
            <Skeleton className="h-10 w-24" />
        </div>
      </div>
      <Skeleton className="h-[600px] w-full" />
    </div>
);


export function CalendarView({
  isAdmin = false,
}: {
  isAdmin?: boolean;
}) {
  const [events, setEvents] = useState<CalendarEventType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEventType | null>(null);
  const [useEthiopianCalendar, setUseEthiopianCalendar] = useState(false);
  const [currentDate, setCurrentDate] = useState(new Date());

  const [newEvent, setNewEvent] = useState({
    title: "",
    description: "",
    start: "",
    end: "",
    type: "school",
  });
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const token = localStorage.getItem("authToken");
        if (!token) {
          throw new Error("Authentication token not found. Please login again.");
        }

        const response = await fetch("/api/events", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          const errorMessage = errorData.error || `Failed to fetch events. Status: ${response.status}`;
          
          if (response.status === 401 || (errorMessage && errorMessage.toLowerCase().includes('unauthorized'))) {
             throw new Error("Session Expired. Please log in again to continue.");
          }
          throw new Error(errorMessage);
        }

        const data: ApiEvent[] = await response.json();
        
        const formattedEvents: CalendarEventType[] = data.map(event => ({
            id: event.id,
            title: event.title,
            start: event.start_date,
            end: event.end_date || undefined,
            allDay: event.is_all_day,
            description: event.description,
            type: event.type
        }));
        
        setEvents(formattedEvents);
      } catch (error: any) {
        setError(error.message);
         if (error.message.includes('Authentication') || error.message.includes('Session Expired')) {
             toast({
                title: "Session Expired",
                description: "Please log in to view the calendar.",
                variant: "destructive",
             });
             localStorage.removeItem("authToken");
             const loginPath = isAdmin ? "/login/admin" : (router.pathname?.includes('/teacher') ? '/login/teacher' : '/login/student');
             router.push(loginPath);
         }
      } finally {
        setIsLoading(false);
      }
    };

    fetchEvents();
  }, [isAdmin, router, toast]);

  const handleEventClick = (clickInfo: any) => {
    const clickedEvent = events.find((event) => event.id === clickInfo.event.id);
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
      type: "school",
    });
    setIsDialogOpen(true);
  };

  const handleAddEvent = async () => {
    const token = localStorage.getItem("authToken");
    if (!token) {
      toast({
        title: "Session Expired",
        description: "Please log in again to create an event.",
        variant: "destructive",
      });
      router.push('/login/admin');
      return;
    }

    try {
      const response = await fetch("/api/events", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
            title: newEvent.title,
            description: newEvent.description,
            start_date: newEvent.start,
            end_date: newEvent.end || null,
            type: newEvent.type,
            is_all_day: !newEvent.start.includes('T') // Simple check if it's all day
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to add event");
      }
      
      const addedEvent: ApiEvent = await response.json();
      
      const newCalendarEvent: CalendarEventType = {
         id: addedEvent.id,
         title: addedEvent.title,
         start: addedEvent.start_date,
         end: addedEvent.end_date || undefined,
         allDay: addedEvent.is_all_day,
         description: addedEvent.description,
         type: addedEvent.type,
      };

      setEvents(prevEvents => [...prevEvents, newCalendarEvent]);

      toast({
        title: "Event Added",
        description: "The new event was successfully added to the calendar.",
      });

      setIsDialogOpen(false);
    } catch (error: any) {
      toast({
        title: "Error adding event",
        description: error.message || "Unknown error",
        variant: "destructive",
      });
    }
  };
  
  const handlePrevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };


  if (isLoading) {
    return <CalendarSkeleton />;
  }

  if (error) {
    return (
        <div className="text-center py-16 text-destructive bg-card rounded-lg">
          <p className="text-lg">{error}</p>
        </div>
    );
  }

  return (
    <div>
        <div className="flex items-center justify-end space-x-2 mb-4">
            <Label htmlFor="calendar-mode">Ethiopian Calendar</Label>
            <Switch
                id="calendar-mode"
                checked={useEthiopianCalendar}
                onCheckedChange={setUseEthiopianCalendar}
            />
        </div>

      { useEthiopianCalendar ? (
        <div className="border rounded-lg p-4">
            <div className="flex justify-between items-center mb-4">
                <Button variant="outline" onClick={handlePrevMonth}>Previous</Button>
                <Button variant="outline" onClick={handleNextMonth}>Next</Button>
            </div>
             <DualCalendar 
                view="ethiopian" 
                currentDate={currentDate} 
                events={events} 
                onDayClick={(date) => console.log(date)}
            />
        </div>
      ) : (
        <FullCalendar
            plugins={[dayGridPlugin, interactionPlugin, timeGridPlugin, listPlugin]}
            initialView="dayGridMonth"
            selectable={isAdmin}
            editable={isAdmin}
            events={events}
            eventClick={handleEventClick}
            select={handleDateSelect}
            headerToolbar={{
            left: "prev,next today",
            center: "title",
            right: "dayGridMonth,timeGridWeek,timeGridDay,listWeek",
            }}
        />
      )}


      {/* === Event Details Dialog === */}
      {selectedEvent && (
        <Dialog open={!!selectedEvent} onOpenChange={() => setSelectedEvent(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{selectedEvent.title}</DialogTitle>
              {selectedEvent.description && (
                <DialogDescription>{selectedEvent.description}</DialogDescription>
              )}
            </DialogHeader>
            <p>
              <strong>Start:</strong>{" "}
              {new Date(selectedEvent.start).toLocaleString()}
            </p>
            {selectedEvent.end && (
              <p>
                <strong>End:</strong>{" "}
                {new Date(selectedEvent.end).toLocaleString()}
              </p>
            )}
            <p>
              <strong>Type:</strong> <span className="capitalize">{selectedEvent.type.replace('_', ' ')}</span>
            </p>
          </DialogContent>
        </Dialog>
      )}

      {/* === Add Event Dialog (Admin only) === */}
      {isAdmin && (
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Event</DialogTitle>
              <DialogDescription>
                Fill in the details for the new event.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Title</Label>
                <Input
                  value={newEvent.title}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, title: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>Description</Label>
                <Textarea
                  value={newEvent.description}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, description: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>Start</Label>
                <Input
                  type="datetime-local"
                  value={newEvent.start}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, start: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>End</Label>
                <Input
                  type="datetime-local"
                  value={newEvent.end}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, end: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>Type</Label>
                <Input
                  value={newEvent.type}
                  onChange={(e) =>
                    setNewEvent({ ...newEvent, type: e.target.value })
                  }
                />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleAddEvent}>Add Event</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
