import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Bell } from "lucide-react";

export default function NotificationsPage() {
  const notifications = [
    { id: 1, title: "New Grade Posted", message: "Your grade for the Physics midterm has been posted.", date: "2 days ago" },
    { id: 2, title: "Upcoming Quiz", message: "Reminder: You have a quiz in Computer Science tomorrow.", date: "1 day ago" },
    { id: 3, title: "Fee Payment Due", message: "Your monthly tuition fee is due next week.", date: "3 days ago" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">Notifications</h1>
        <p className="text-muted-foreground">
          Stay updated with important alerts and messages.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Notifications</CardTitle>
          <CardDescription>Here is a list of your recent notifications.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {notifications.map((notification) => (
              <div key={notification.id} className="flex items-start gap-4 p-4 rounded-lg border bg-muted/50">
                <div className="p-2 bg-primary/10 text-primary rounded-full mt-1">
                    <Bell className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex justify-between items-start">
                      <h3 className="font-semibold">{notification.title}</h3>
                      <p className="text-xs text-muted-foreground">{notification.date}</p>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {notification.message}
                  </p>
                </div>
              </div>
            ))}
             {notifications.length === 0 && (
              <div className="text-center py-16 text-muted-foreground">
                <p>You have no new notifications.</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
