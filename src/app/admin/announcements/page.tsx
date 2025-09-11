
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PlusCircle } from "lucide-react";
import { announcements as initialAnnouncements } from "@/lib/data";
import { format } from "date-fns";
import type { Announcement } from "@/lib/types";
import { NewAnnouncementDialog } from "@/components/new-announcement-dialog";

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>(initialAnnouncements);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleCreateAnnouncement = (newAnnouncement: Announcement) => {
    setAnnouncements([newAnnouncement, ...announcements]);
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-headline">Communication</h1>
          <p className="text-muted-foreground">
            Create and manage announcements for all users.
          </p>
        </div>
        <Button onClick={() => setIsDialogOpen(true)}>
            <PlusCircle className="mr-2 h-4 w-4" />
            New Announcement
        </Button>
      </div>

      <NewAnnouncementDialog 
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onAnnouncementAdded={handleCreateAnnouncement}
      />

      <Card>
        <CardHeader>
          <CardTitle>Published Announcements</CardTitle>
          <CardDescription>
            These announcements are visible to students and teachers.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {announcements.length > 0 ? (
            <div className="space-y-4">
              {announcements.map((announcement) => (
                <div key={announcement.id} className="p-4 rounded-lg border bg-muted/50">
                    <div className="flex justify-between items-start">
                        <h3 className="font-semibold">{announcement.title}</h3>
                        <p className="text-xs text-muted-foreground">{format(announcement.date, 'PPP')}</p>
                    </div>
                  <p className="text-sm text-muted-foreground mt-1">
                    {announcement.content}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 text-muted-foreground">
              <p>There are no announcements to display.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
