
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
import type { Exam, User, Course } from "@/lib/types";
import { MultiSelect } from "./ui/multi-select";

interface EditExamDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  exam: Exam;
  onExamUpdated: () => void;
}

export function EditExamDialog({ open, onOpenChange, exam, onExamUpdated }: EditExamDialogProps) {
  const [date, setDate] = useState<Date | undefined>();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
      name: '',
      grade: '',
      section: '',
      subject: [] as string[],
      status: '',
  });

  const [students, setStudents] = useState<User[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);


  useEffect(() => {
    if (open) {
        const initialSubjects = typeof exam.subject === 'string' 
            ? exam.subject.split(',').map(s => s.trim()).filter(Boolean)
            : (Array.isArray(exam.subject) ? exam.subject : []);

        setFormData({
            name: exam.name,
            grade: exam.grade,
            section: exam.section || 'all',
            subject: initialSubjects,
            status: exam.status,
        });
        setDate(exam.startDate);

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
  }, [exam, open]);

  const gradeOptions = useMemo(() => {
    const grades = [...new Set(students.map(s => s.grade).filter(Boolean))];
    return grades.sort((a, b) => (parseInt(a!.replace('Grade ', '')) - parseInt(b!.replace('Grade ', ''))));
  }, [students]);

  const sectionOptions = useMemo(() => {
    if (!formData.grade) return [];
    const sections = [...new Set(students.filter(s => s.grade === formData.grade).map(s => s.section).filter(Boolean))];
    return sections.sort();
  }, [students, formData.grade]);

  const subjectOptions = useMemo(() => {
    if (!formData.grade) return [];
    const gradeNumber = formData.grade.replace('Grade ', '');
    const subjects = [...new Set(courses.filter(c => String(c.grade) === gradeNumber).map(c => c.title))];
    return subjects.sort().map(s => ({ value: s, label: s }));
  }, [courses, formData.grade]);
  
  const handleChange = (field: keyof Omit<typeof formData, 'subject'>, value: string) => {
    setFormData(prev => {
        const newState = { ...prev, [field]: value };
        if (field === 'grade') {
            newState.section = 'all';
            newState.subject = [];
        }
        return newState;
    });
  };

  const handleUpdateExam = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError(null);

    if (!date) {
        setError("Please select a date for the exam.");
        setIsLoading(false);
        return;
    }

    const examPayload = {
      ...formData,
      section: formData.section === 'all' ? '' : formData.section,
      subject: formData.subject.join(', '),
      startdate: format(date, 'yyyy-MM-dd'),
      enddate: format(date, 'yyyy-MM-dd'),
    };

    try {
        const token = localStorage.getItem('authToken');
        const response = await fetch(`/api/exams/${exam.id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(examPayload)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to update exam');
        }

        toast({
            title: "Exam Updated!",
            description: `The exam "${formData.name}" has been successfully updated.`,
        });

        onExamUpdated();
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
          <DialogTitle>Edit Exam Details</DialogTitle>
          <DialogDescription>
            Update the information for &quot;{exam.name}&quot;.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleUpdateExam}>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="exam-name" className="text-right">
                Exam Name
              </Label>
              <Input id="exam-name" name="exam-name" value={formData.name} onChange={(e) => handleChange('name', e.target.value)} className="col-span-3" required />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="grade-select" className="text-right">
                Grade
              </Label>
              <Select name="grade-select" value={formData.grade} onValueChange={(value) => handleChange('grade', value)} required>
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select a grade" />
                </SelectTrigger>
                <SelectContent>
                  {gradeOptions.map(g => (
                    <SelectItem key={g} value={g!}>{g}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="section" className="text-right">
                Section
              </Label>
               <Select name="section-select" value={formData.section} onValueChange={(value) => handleChange('section', value)} disabled={!formData.grade}>
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select a section (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sections</SelectItem>
                  {sectionOptions.map(s => (
                    <SelectItem key={s} value={s!}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="subject" className="text-right">
                Subject(s)
              </Label>
              <MultiSelect
                options={subjectOptions}
                selected={formData.subject}
                onChange={(value) => setFormData(prev => ({...prev, subject: value}))}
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
             <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="status-select" className="text-right">
                Status
              </Label>
              <Select name="status-select" value={formData.status} onValueChange={(value) => handleChange('status', value)} required>
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Scheduled">Scheduled</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                  <SelectItem value="Cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {error && <p className="col-span-4 text-center text-sm text-destructive">{error}</p>}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isLoading ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

    