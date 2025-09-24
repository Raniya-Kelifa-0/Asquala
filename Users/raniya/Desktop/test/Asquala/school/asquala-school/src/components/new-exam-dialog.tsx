
"use client";

import { useState, useEffect, useMemo } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { CalendarIcon, Loader2 } from "lucide-react";
import { Calendar } from "./ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import type { User, Course } from "@/lib/types";
import { MultiSelect } from "./ui/multi-select";

interface NewExamDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onExamScheduled: () => void;
}

export function NewExamDialog({ open, onOpenChange, onExamScheduled }: NewExamDialogProps) {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();
  
  const [students, setStudents] = useState<User[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedGrade, setSelectedGrade] = useState<string>('');
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);

  useEffect(() => {
    if (open) {
      const fetchData = async () => {
        try {
          const token = localStorage.getItem('authToken');
          if (!token) throw new Error('Authentication token not found.');
          
          const [usersRes, coursesRes] = await Promise.all([
            fetch('/api/users', { headers: { 'Authorization': `Bearer ${token}` } }),
            fetch('/api/courses', { headers: { 'Authorization': `Bearer ${token}` } })
          ]);
          
          if (!usersRes.ok) throw new Error('Failed to fetch students');
          if (!coursesRes.ok) throw new Error('Failed to fetch courses');
          
          const usersData = await usersRes.json();
          const coursesData = await coursesRes.json();

          const studentUsers = (Array.isArray(usersData) ? usersData : usersData.users).filter((user: User) => user.role === 'student');
          const allCourses = Array.isArray(coursesData) ? coursesData : coursesData.courses;

          setStudents(studentUsers);
          setCourses(allCourses);

        } catch (err: any) {
          setError(err.message);
        }
      };
      fetchData();
    }
  }, [open]);

  const gradeOptions = useMemo(() => {
    const grades = [...new Set(students.map(s => s.grade).filter(Boolean))];
    return grades.sort((a, b) => (parseInt(a!.replace('Grade ', '')) - parseInt(b!.replace('Grade ', ''))));
  }, [students]);

  const sectionOptions = useMemo(() => {
    if (!selectedGrade) return [];
    const sections = [...new Set(students.filter(s => s.grade === selectedGrade).map(s => s.section).filter(Boolean))];
    return sections.sort();
  }, [students, selectedGrade]);

  const subjectOptions = useMemo(() => {
    if (!selectedGrade) return [];
    const gradeNumber = selectedGrade.replace('Grade ', '');
    const subjects = [...new Set(courses.filter(c => String(c.grade) === gradeNumber).map(c => c.title))];
    return subjects.sort().map(s => ({ value: s, label: s }));
  }, [courses, selectedGrade]);

  const handleGradeChange = (grade: string) => {
    setSelectedGrade(grade);
    setSelectedSubjects([]);
  }

  const handleScheduleExam = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);

    const form = event.currentTarget;
    const name = (form.elements.namedItem("exam-name") as HTMLInputElement).value;
    const grade = (form.elements.namedItem("grade-select") as HTMLInputElement).value;
    const section = (form.elements.namedItem("section-select") as HTMLInputElement).value;
    const subject = selectedSubjects.join(', ');
    const startDate = date;

    if (!startDate) {
        setError("Please select a date for the exam.");
        setIsLoading(false);
        return;
    }

    if (!subject) {
        setError("Please select at least one subject.");
        setIsLoading(false);
        return;
    }

    const examPayload = {
      name,
      grade,
      section: section === 'all' ? '' : section,
      subject,
      startdate: format(startDate, 'yyyy-MM-dd'),
      enddate: format(startDate, 'yyyy-MM-dd'),
      status: "Scheduled",
    };

    try {
        const token = localStorage.getItem('authToken');
        const response = await fetch('/api/exams', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(examPayload)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to schedule exam');
        }

        toast({
            title: "Exam Scheduled!",
            description: `The exam "${name}" has been added to the calendar.`,
        });

        onExamScheduled();
        form.reset();
        setDate(new Date());
        setSelectedGrade('');
        setSelectedSubjects([]);
        onOpenChange(false);
    } catch (err: any) {
        setError(err.message);
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Schedule a New Exam</DialogTitle>
          <DialogDescription>
            Fill in the details below to add a new exam to the schedule.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleScheduleExam}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="exam-name" className="text-right">
                Exam Name
              </Label>
              <Input id="exam-name" name="exam-name" className="col-span-3" required />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="grade-select" className="text-right">
                Grade
              </Label>
              <Select name="grade-select" required onValueChange={handleGradeChange}>
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select a grade" />
                </SelectTrigger>
                <SelectContent>
                  {gradeOptions.map(grade => (
                    <SelectItem key={grade} value={grade!}>{grade}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="section-select" className="text-right">
                Section
              </Label>
              <Select name="section-select" disabled={!selectedGrade}>
                 <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select a section (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sections</SelectItem>
                  {sectionOptions.map(section => (
                    <SelectItem key={section} value={section!}>{section}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="subject-select" className="text-right">
                Subject(s)
              </Label>
               <MultiSelect
                options={subjectOptions}
                selected={selectedSubjects}
                onChange={setSelectedSubjects}
                className="col-span-3"
                placeholder="Select subjects..."
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="date" className="text-right">
                Date
              </Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={cn(
                      "col-span-3 justify-start text-left font-normal",
                      !date && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPP") : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            {error && <p className="col-span-4 text-center text-sm text-destructive">{error}</p>}
          </div>
          <DialogFooter>
            <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isLoading ? "Scheduling..." : "Schedule Exam"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

    