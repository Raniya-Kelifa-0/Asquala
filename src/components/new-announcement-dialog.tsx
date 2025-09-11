
"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Announcement } from "@/lib/types";

interface NewAnnouncementDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAnnouncementAdded: (announcement: Announcement) => void;
}

export function NewAnnouncementDialog({ open, onOpenChange, onAnnouncementAdded }: NewAnnouncementDialogProps) {
  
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
    
    onAnnouncementAdded(newAnnouncement);
    form.reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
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
  );
}
