
'use client';

import {
  Bar,
  BarChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { GraduationCap, TrendingUp, User, Star } from "lucide-react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

// Mock data for the report
const gradePerformanceData = [
  { grade: "Grade 1", averageScore: 88.5 },
  { grade: "Grade 2", averageScore: 89.2 },
  { grade: "Grade 3", averageScore: 90.1 },
  { grade: "Grade 4", averageScore: 85.7 },
  { grade: "Grade 5", averageScore: 88.0 },
  { grade: "Grade 6", averageScore: 87.3 },
  { grade: "Grade 7", averageScore: 85.9 },
  { grade: "Grade 8", averageScore: 83.1 },
  { grade: "Grade 9", averageScore: 86.4 },
  { grade: "Grade 10", averageScore: 89.8 },
  { grade: "Grade 11", averageScore: 87.5 },
  { grade: "Grade 12", averageScore: 84.2 },
];

const topStudentsData = [
    { name: "Robel Girma", grade: "Grade 12", score: 96, avatar: "https://api.dicebear.com/8.x/micah/svg?seed=Robel" },
    { name: "Mekdes Hailu", grade: "Grade 9", score: 95, avatar: "https://api.dicebear.com/8.x/micah/svg?seed=Mekdes" },
    { name: "Feven Teshome", grade: "Grade 8", score: 94, avatar: "https://api.dicebear.com/8.x/micah/svg?seed=Feven" },
    { name: "Hawani Nasir", grade: "Grade 5", score: 93, avatar: "https://api.dicebear.com/8.x/micah/svg?seed=Hawani" },
];

const overallAverage = (gradePerformanceData.reduce((acc, item) => acc + item.averageScore, 0) / gradePerformanceData.length).toFixed(1);


export default function StudentPerformanceReportPage() {
    return (
        <div className="space-y-6">
            <Breadcrumb>
                <BreadcrumbList>
                <BreadcrumbItem>
                    <BreadcrumbLink href="/admin">Dashboard</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                    <BreadcrumbLink href="/admin/reports">Reports</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                    <BreadcrumbPage>Student Performance</BreadcrumbPage>
                </BreadcrumbItem>
                </BreadcrumbList>
            </Breadcrumb>
            <div>
                <h1 className="text-3xl font-bold font-headline">Student Performance Report</h1>
                <p className="text-muted-foreground">An overview of academic performance across the school.</p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Overall Average Score</CardTitle>
                        <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{overallAverage}%</div>
                        <p className="text-xs text-muted-foreground">+2.1% from last semester</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Top Performer</CardTitle>
                        <Star className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{topStudentsData[0].name}</div>
                        <p className="text-xs text-muted-foreground">{topStudentsData[0].grade} - {topStudentsData[0].score}%</p>
                    </CardContent>
                </Card>
                 <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Students</CardTitle>
                        <User className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">1,250</div>
                        <p className="text-xs text-muted-foreground">active enrollments</p>
                    </CardContent>
                </Card>
            </div>

             <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
                <Card className="lg:col-span-3">
                    <CardHeader>
                        <CardTitle>Average Score by Grade</CardTitle>
                        <CardDescription>A visual comparison of academic performance across grade levels.</CardDescription>
                    </CardHeader>
                    <CardContent className="h-[350px] w-full">
                        <ResponsiveContainer>
                            <BarChart data={gradePerformanceData}>
                                <XAxis
                                dataKey="grade"
                                stroke="#888888"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                                />
                                <YAxis
                                stroke="#888888"
                                fontSize={12}
                                tickLine={false}
                                axisLine={false}
                                tickFormatter={(value) => `${value}%`}
                                />
                                <Tooltip 
                                    cursor={{fill: 'hsl(var(--accent))', opacity: 0.1}}
                                    contentStyle={{ 
                                        background: 'hsl(var(--background))', 
                                        border: '1px solid hsl(var(--border))',
                                        borderRadius: 'var(--radius)'
                                    }}
                                />
                                <Bar dataKey="averageScore" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card>
                 <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Top Performing Students</CardTitle>
                        <CardDescription>The highest-achieving students this semester.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Student</TableHead>
                                    <TableHead className="text-right">Score</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {topStudentsData.map((student) => (
                                <TableRow key={student.name}>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-9 w-9">
                                                <AvatarImage src={student.avatar} alt={student.name} />
                                                <AvatarFallback>{student.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                                            </Avatar>
                                            <div>
                                                <p className="font-medium">{student.name}</p>
                                                <p className="text-sm text-muted-foreground">{student.grade}</p>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Badge className="text-base font-bold w-16 justify-center bg-green-100 text-green-800">{student.score}%</Badge>
                                    </TableCell>
                                </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
