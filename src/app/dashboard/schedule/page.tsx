import { schedule } from "@/lib/data";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export default function SchedulePage() {
  const eventDays = schedule.map(event => event.date);

  const getEventTypeColor = (type: string) => {
    switch (type) {
      case 'lecture': return 'bg-blue-500';
      case 'exam': return 'bg-red-500';
      case 'holiday': return 'bg-yellow-500 text-black';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">My Schedule</h1>
        <p className="text-muted-foreground">
          Your weekly and monthly academic calendar.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="p-0">
               <Calendar
                  mode="multiple"
                  selected={eventDays}
                  className="p-4 w-full"
                  classNames={{
                    day_selected: "bg-primary/90 text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground",
                  }}
               />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
            <Card>
                <CardHeader>
                    <CardTitle>Upcoming Events</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {schedule
                            .sort((a, b) => a.date.getTime() - b.date.getTime())
                            .map(event => (
                            <div key={event.id} className="flex items-start gap-4">
                                <div className="flex flex-col items-center">
                                    <p className="font-bold text-lg">{format(event.date, 'dd')}</p>
                                    <p className="text-sm text-muted-foreground">{format(event.date, 'MMM')}</p>
                                </div>
                                <div>
                                    <p className="font-semibold">{event.title}</p>
                                    <Badge variant="secondary" className={cn("capitalize text-white", getEventTypeColor(event.type))}>{event.type}</Badge>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
