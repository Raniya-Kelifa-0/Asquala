import { attendance } from "@/lib/data";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export default function AttendancePage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">My Attendance</h1>
        <p className="text-muted-foreground">
          Track your attendance for each of your courses.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {attendance.map((record) => {
          const percentage = Math.round((record.present / record.totalClasses) * 100);
          return (
            <Card key={record.courseId}>
              <CardHeader>
                <CardTitle>{record.courseTitle}</CardTitle>
                <CardDescription>Overall Attendance</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-3xl font-bold">{percentage}%</span>
                  <div className="text-right">
                    <p className="font-semibold text-green-600">{record.present} Present</p>
                    <p className="font-semibold text-red-600">{record.absent} Absent</p>
                  </div>
                </div>
                <Progress value={percentage} aria-label={`${percentage}% attendance`} />
                <p className="text-sm text-muted-foreground text-center">
                  Based on {record.totalClasses} total classes.
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
