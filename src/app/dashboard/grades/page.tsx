import { grades } from "@/lib/data";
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
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export default function GradesPage() {
  const getGradeColor = (grade: string) => {
    if (grade.startsWith('A')) return 'bg-green-500 hover:bg-green-500';
    if (grade.startsWith('B')) return 'bg-blue-500 hover:bg-blue-500';
    if (grade.startsWith('C')) return 'bg-yellow-500 hover:bg-yellow-500';
    return 'bg-red-500 hover:bg-red-500';
  };

  const quarters = [...new Set(grades.map(g => g.quarter))].sort();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">My Grades & Results</h1>
        <p className="text-muted-foreground">
          View your academic performance and track your progress.
        </p>
      </div>

      <div className="space-y-6">
        {quarters.map(quarter => (
          <Card key={quarter}>
            <CardHeader>
              <CardTitle>{quarter}</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Course</TableHead>
                    <TableHead className="text-right">Grade</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {grades.filter(g => g.quarter === quarter).map((grade) => (
                    <TableRow key={grade.courseId}>
                      <TableCell className="font-medium">{grade.courseTitle}</TableCell>
                      <TableCell className="text-right">
                        <Badge className={cn("text-white", getGradeColor(grade.grade))}>{grade.grade}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
