
import { CalendarView } from "@/components/calendar-view";
import { schedule } from "@/lib/data";

export default function AdminCalendarPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">School Calendar Management</h1>
        <p className="text-muted-foreground">
          Manage and publish school-wide events and announcements on the calendar.
        </p>
      </div>
      <CalendarView initialEvents={schedule} isAdmin={true} />
    </div>
  );
}
