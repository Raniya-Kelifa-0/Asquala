
'use client';

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import type { User } from "@/lib/types";
import { users as allUsers } from "@/lib/data";
import { Loader2 } from "lucide-react";

interface EditHomeroomTeacherDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  grade: string;
  section: string;
  currentTeacher?: string;
  onUpdated: () => void;
}

export function EditHomeroomTeacherDialog({
  open,
  onOpenChange,
  grade,
  section,
  currentTeacher,
  onUpdated,
}: EditHomeroomTeacherDialogProps) {
  const [teachers, setTeachers] = useState<User[]>([]);
  const [selectedTeacherId, setSelectedTeacherId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (open) {
      const teacherList = allUsers.filter((u) => u.role === "teacher");
      setTeachers(teacherList);
      
      const found = teacherList.find(t => t.name === currentTeacher);
      if (found) setSelectedTeacherId(found.id);
    }
  }, [open, currentTeacher]);

  const handleUpdate = async () => {
    setIsLoading(true);
    try {
      // Mock update
      await new Promise((resolve) => setTimeout(resolve, 800));
      
      const teacherName = teachers.find(t => t.id === selectedTeacherId)?.name || 'Unassigned';

      toast({
        title: "Homeroom Updated",
        description: `Successfully assigned ${teacherName} to ${grade}, Section ${section}.`,
      });
      
      onUpdated();
      onOpenChange(false);
    } catch (e) {
      toast({
        title: "Error",
        description: "Failed to update homeroom assignment.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Update Homeroom Teacher</DialogTitle>
          <DialogDescription>
            Assign a teacher to lead <strong>{grade} - Section {section}</strong>.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="teacher" className="text-right">
              Teacher
            </Label>
            <Select value={selectedTeacherId} onValueChange={setSelectedTeacherId}>
              <SelectTrigger className="col-span-3">
                <SelectValue placeholder="Select a teacher" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="unassigned">Unassigned</SelectItem>
                {teachers.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleUpdate} disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Assignment
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
