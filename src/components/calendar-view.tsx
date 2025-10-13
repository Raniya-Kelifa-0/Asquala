
"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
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
import type { CalendarEvent as ApiEvent, Holiday, ScheduleEvent } from "@/lib/types";
import { DualCalendar } from "./dual-calendar";
import { holidays, academicCalendar } from "@/lib/calendar-data";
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
import { format, parseISO } from "date-fns";
import { Info, Clock, Tag, Users, AlertTriangle, Download } from "lucide-react";
import { CalendarPdfView } from "./calendar-pdf-view";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

interface EventDetails extends ScheduleEvent {
    audience?: string;
    is_all_day?: boolean;
}

export function CalendarView({ isAdmin = false }: { isAdmin?: boolean }) {
  const [apiEvents, setApiEvents] = useState<ApiEvent[]>([]);
  const [combinedEvents, setCombinedEvents] = useState<ScheduleEvent[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<EventDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [newEvent, setNewEvent] = useState({
    title: "",
    description: "",
    start: "",
    end: "",
    is_all_day: false,
    type: "school_event",
    audience: "all",
  });
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isPdfDialogOpen, setIsPdfDialogOpen] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const pdfRef = useRef<HTMLDivElement>(null);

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
     const scheduleEventsForCalendar: ScheduleEvent[] = apiEvents.map(e => ({
        id: e.id,
        title: e.title,
        date: parseISO(e.start_date),
        endDate: e.end_date ? parseISO(e.end_date) : undefined,
        type: e.type as any,
        description: e.description || undefined,
        audience: e.audience,
        is_all_day: e.is_all_day,
      }));

      const holidayEventsForCalendar: ScheduleEvent[] = holidays.map(h => ({
        id: h.name.replace(/\s+/g, '-').toLowerCase(), // Create a unique ID
        title: h.name,
        date: h.date,
        is_all_day: true,
        type: 'holiday',
      }));

      const academicEventsForCalendar = academicCalendar.map(ae => ({
        id: ae.title.replace(/\s+/g, '-').toLowerCase(), // Create a unique ID
        title: ae.title,
        date: ae.date,
        endDate: ae.endDate,
        type: 'academic' as const,
        is_all_day: true,
      }));

      setCombinedEvents([...scheduleEventsForCalendar, ...holidayEventsForCalendar, ...academicEventsForCalendar]);

  }, [apiEvents]);

  const handleEventClick = (event: ScheduleEvent) => {
    setSelectedEvent(event as EventDetails);
  };

  const handleDateSelect = (date: Date) => {
    if (!isAdmin) return;
    setNewEvent({
      title: "",
      description: "",
      start: format(date, "yyyy-MM-dd'T'HH:mm"),
      end: "",
      is_all_day: false,
      type: "school_event",
      audience: "all",
    });
    setIsAddDialogOpen(true);
  };

  const handleAddEvent = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const token = localStorage.getItem("authToken");
    if (!token) return;

    const payload = {
        ...newEvent,
        start_date: newEvent.start,
        end_date: newEvent.end || null,
    };

    try {
      const response = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({error: "An unexpected error occurred"}));
        throw new Error(errorData.error);
      }
      toast({ title: "Event Added", description: "The new event was successfully added." });
      setIsAddDialogOpen(false);
      fetchEvents(new AbortController().signal);
    } catch (error: any) {
      toast({ title: "Error adding event", description: error.message, variant: "destructive" });
    }
  };
  
  const getEventTypeColor = (type?: string) => {
    switch(type) {
      case 'holiday':
        return 'bg-yellow-500';
      case 'academic':
        return 'bg-green-500';
      case 'exam':
        return 'bg-red-500';
      default:
        return 'bg-primary';
    }
  }

  const handleDownloadPdf = () => {
    const input = pdfRef.current;
    if (input) {
      html2canvas(input, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
      }).then(canvas => {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF({
          orientation: 'landscape',
          unit: 'mm',
          format: 'a4',
        });
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = pdf.internal.pageSize.getHeight();
        const canvasWidth = canvas.width;
        const canvasHeight = canvas.height;
        const ratio = canvasWidth / canvasHeight;
        
        let imgWidth = pdfWidth;
        let imgHeight = imgWidth / ratio;
        if (imgHeight > pdfHeight) {
          imgHeight = pdfHeight;
          imgWidth = imgHeight * ratio;
        }

        const x = (pdfWidth - imgWidth) / 2;
        const y = (pdfHeight - imgHeight) / 2;

        pdf.addImage(imgData, 'PNG', x, y, imgWidth, imgHeight);
        pdf.save(`School-Calendar-${new Date().getFullYear()}.pdf`);
      });
    }
  };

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
    <>
      <div className="flex justify-end mb-4">
          <Button onClick={() => setIsPdfDialogOpen(true)} id="calendar-download-button">
            <Download className="mr-2 h-4 w-4" />
            Download Calendar
          </Button>
      </div>

      <Card id="calendar-card">
        <CardContent className="p-4">
          <DualCalendar
            events={combinedEvents}
            onDayClick={handleDateSelect}
            onEventClick={handleEventClick}
            isAdmin={isAdmin}
          />
        </CardContent>
      </Card>

      {selectedEvent && (
          <Dialog open={!!selectedEvent} onOpenChange={() => setSelectedEvent(null)}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  <span className={`h-3 w-3 rounded-full ${getEventTypeColor(selectedEvent.type)}`} />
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
                    {selectedEvent.is_all_day ? (
                      selectedEvent.endDate ? 
                      `All day from ${format(selectedEvent.date, 'PPP')} to ${format(selectedEvent.endDate, 'PPP')}` 
                      : `All day on ${format(selectedEvent.date, 'PPP')}`
                    ) : (
                      <>
                        <strong>Start:</strong> {format(selectedEvent.date, 'PPP p')}
                        {selectedEvent.endDate && <> <br/> <strong>End:</strong> {format(selectedEvent.endDate, 'PPP p')}</>}
                      </>
                    )}
                  </p>
                </div>
                 <div className="flex items-start gap-3">
                  <Tag className="h-4 w-4 mt-1 text-muted-foreground flex-shrink-0"/>
                  <p className="capitalize">{selectedEvent.type.replace(/_/g, ' ')}</p>
                </div>
                 {selectedEvent.audience && <div className="flex items-start gap-3">
                  <Users className="h-4 w-4 mt-1 text-muted-foreground flex-shrink-0"/>
                  <p className="capitalize">{selectedEvent.audience}</p>
                </div>}
              </div>
            </DialogContent>
          </Dialog>
        )}
        
        {isAdmin && (
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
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
                              <SelectItem value="academic">Academic</SelectItem>
                              </SelectContent>
                          </Select>
                      </div>
                  </div>
                   <div>
                      <Label htmlFor="audience">Audience</Label>
                      <Select value={newEvent.audience} onValueChange={(value) => setNewEvent({ ...newEvent, audience: value })}>
                          <SelectTrigger>
                          <SelectValue placeholder="Select audience" />
                          </SelectTrigger>
                          <SelectContent>
                          <SelectItem value="all">All</SelectItem>
                          <SelectItem value="teachers">Teachers Only</SelectItem>
                          <SelectItem value="students">Students Only</SelectItem>
                          </SelectContent>
                      </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>Cancel</Button>
                  <Button type="submit">Add Event</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}

        <Dialog open={isPdfDialogOpen} onOpenChange={setIsPdfDialogOpen}>
            <DialogContent className="max-w-7xl">
              <DialogHeader>
                  <DialogTitle>Download School Calendar</DialogTitle>
                  <DialogDescription>
                      Review the event list below. Click Download to save it as a PDF.
                  </DialogDescription>
              </DialogHeader>
              <div className="max-h-[70vh] overflow-y-auto p-2 bg-gray-200">
                <div style={{ width: '297mm', minHeight: '210mm' }}>
                    <CalendarPdfView events={combinedEvents} ref={pdfRef}/>
                </div>
              </div>
              <DialogFooter>
                  <Button variant="outline" onClick={() => setIsPdfDialogOpen(false)}>Cancel</Button>
                  <Button onClick={handleDownloadPdf}><Download className="mr-2 h-4 w-4"/>Download PDF</Button>
              </DialogFooter>
            </DialogContent>
        </Dialog>
    </>
  );
}
