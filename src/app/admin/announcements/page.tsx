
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PlusCircle } from "lucide-react";
import { announcements as initialAnnouncements } from "@/lib/data";
import { format } from "date-fns";
import type { Announcement } from "@/lib/types";

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>(initialAnnouncements);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleCreateAnnouncement = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const title = (form.elements.namedItem("title") as HTMLInputElement).value;
    const content = (form.elements.namedItem("content") as HTMLTextAreaElement).value;

    const newAnnouncement: Announcement = {
      id: `ann-${Date.now()}`,
      title,
      content,
      date: new Date(),
    };
    
    setAnnouncements([newAnnouncement, ...announcements]);
    
    form.reset();
    setIsDialogOpen(false); // Close the dialog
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
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              New Announcement
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create a New Announcement</DialogTitle>
              <DialogDescription>
                This message will be broadcast to all students and teachers.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateAnnouncement}>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="title" className="text-right">
                    Title
                  </Label>
                  <Input
                    id="title"
                    name="title"
                    placeholder="e.g., School Holiday"
                    className="col-span-3"
                    required
                  />
                </div>
                <div className="grid grid-cols-4 items-start gap-4">
                  <Label htmlFor="content" className="text-right pt-2">
                    Content
                  </Label>
                  <Textarea
                    id="content"
                    name="content"
                    placeholder="Enter the full announcement details here..."
                    className="col-span-3 min-h-[120px]"
                    required
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit">Publish Announcement</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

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
