import Image from "next/image";
import { courses } from "@/lib/data";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MoreVertical } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function AdminCoursesPage() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-headline">Manage Courses</h1>
          <p className="text-muted-foreground">
            Add, edit, and manage all courses in the system.
          </p>
        </div>
        <Button>Add New Course</Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map((course) => (
          <Card key={course.id} className="flex flex-col">
            <CardHeader className="p-0 relative">
               <Image
                src={course.image}
                alt={course.title}
                width={600}
                height={400}
                className="rounded-t-lg object-cover aspect-[3/2]"
                data-ai-hint={`${course.category} course`}
              />
            </CardHeader>
            <CardContent className="flex-grow p-6 space-y-2">
                <Badge variant="secondary">{course.category}</Badge>
                <CardTitle className="font-headline text-xl">{course.title}</CardTitle>
                <CardDescription>{course.description}</CardDescription>
            </CardContent>
            <CardFooter className="p-6 pt-0">
               <div className="flex justify-between items-center w-full">
                 <Button variant="outline">View Details</Button>
                 <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                            <MoreVertical className="h-4 w-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem>Edit Course</DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive">Delete Course</DropdownMenuItem>
                    </DropdownMenuContent>
                 </DropdownMenu>
               </div>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
}
