
import { CalendarView } from "@/components/calendar-view";

export default function StudentCalendarPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">School Calendar</h1>
        <p className="text-muted-foreground">
          View important dates, holidays, and school events for the academic year.
        </p>
      </div>
      <CalendarView isAdmin={false} />
    </div>
  );
}
