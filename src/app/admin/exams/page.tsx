
import { exams } from "@/lib/data";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MoreHorizontal, CalendarPlus, FileUp } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export default function ExamsPage() {
    
  const getStatusVariant = (status: string) => {
    switch (status) {
      case "Scheduled":
        return "bg-blue-100 text-blue-800";
      case "Completed":
        return "bg-green-100 text-green-800";
      case "Cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-headline">Exams & Assessments</h1>
          <p className="text-muted-foreground">
            Schedule, manage, and track all exams.
          </p>
        </div>
        <div className="flex gap-2">
           <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">
                <FileUp className="mr-2 h-4 w-4" />
                Import Schedule
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Import Exam Schedule</DialogTitle>
                <DialogDescription>
                  Upload a CSV or Excel file to schedule multiple exams at once.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <p className="text-sm text-muted-foreground">
                  Please ensure your file has the following columns: <strong>Exam Name</strong>, <strong>Grade</strong>, <strong>Section</strong>, <strong>Subject</strong>, <strong>Start Date (YYYY-MM-DD)</strong>.
                </p>
                <div className="grid w-full max-w-sm items-center gap-1.5">
                  <Label htmlFor="schedule-file">Schedule File</Label>
                  <Input id="schedule-file" type="file" />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit">Upload and Schedule</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Button>
            <CalendarPlus className="mr-2 h-4 w-4" />
            Schedule New Exam
          </Button>
        </div>
      </div>

      <Card>
         <CardHeader>
          <CardTitle>Scheduled Exams</CardTitle>
          <CardDescription>
            A list of all upcoming and completed exams.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Exam Name</TableHead>
                <TableHead>Grade & Section</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {exams.map((exam) => (
                <TableRow key={exam.id}>
                  <TableCell className="font-medium">{exam.name}</TableCell>
                  <TableCell>
                    {exam.grade}, Section {exam.section}
                  </TableCell>
                  <TableCell>{exam.subject}</TableCell>
                  <TableCell>
                    {format(exam.startDate, "PPP")}
                  </TableCell>
                   <TableCell>
                    <Badge variant="outline" className={cn("capitalize", getStatusVariant(exam.status))}>
                      {exam.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem>View Results</DropdownMenuItem>
                        <DropdownMenuItem>Edit Details</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive">
                          Cancel Exam
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
           {exams.length === 0 && (
              <div className="text-center py-16 text-muted-foreground">
                  <p>No exams have been scheduled yet.</p>
              </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
