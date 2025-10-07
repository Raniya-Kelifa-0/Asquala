
import { tourData } from './tour-data';

// This file is DEPRECATED and will be removed.
// Tour logic is now handled by tour-data.ts and the new HelpGuider component.

interface HelpContent {
  title: string;
  content: string;
}

export const helpData: Record<string, HelpContent> = {
    "/admin": {
        title: "Admin Dashboard",
        content: "This is your command center. Here you can see a quick overview of your school's vital statistics like student and teacher counts, active courses, and upcoming exams. Use the sidebar to navigate to different management sections."
    },
    "/admin/students": {
        title: "Student Management",
        content: "On this page, you can manage all student information. Students are grouped by grade and section. You can add a new student individually, or import a list of students using a CSV file. Use the search bar to quickly find a student by name or phone number."
    },
    "/admin/teachers": {
        title: "Teacher Management",
        content: "View and manage all teachers in your school. You can add new teachers, edit their details (like assigned subjects and classes), or remove them. The 'Import' feature allows you to add multiple teachers at once from a CSV file."
    },
    "/admin/courses": {
        title: "Classes & Subjects",
        content: "This page gives you a complete overview of all the subjects offered, organized by grade level. For higher grades (11 and 12), courses are also separated into Natural and Social science streams."
    },
    "/admin/exams": {
        title: "Exams & Assessments",
        content: "Manage all school-wide exams here. You can schedule a new internal exam or import a full schedule from a CSV file. This page also displays the countdown to important national exams."
    },
    "/admin/calendar": {
        title: "Calendar Management",
        content: "As an admin, you can add, view, and manage school-wide events on the calendar. Click on any date to create a new event. You can switch between Gregorian and Ethiopian calendar views."
    },
    "/dashboard": {
        title: "Student Dashboard",
        content: "Welcome to your personal dashboard! This page gives you a quick summary of your enrolled courses, overall average, and recent school announcements. It's your starting point for all your learning activities."
    },
    "/dashboard/courses": {
        title: "Explore Courses",
        content: "Here you can see all the courses available to you. Click on any course to see its lessons and track your progress. You can use the search and filter options to find specific subjects."
    },
    "/dashboard/grades": {
        title: "My Grades & Results",
        content: "This page shows your academic performance, organized by quarter. When your report card is approved by your teacher, you can view and download it from here. The colored badges next to your scores give you a quick visual indication of your performance."
    },
    "/teacher": {
        title: "Teacher Dashboard",
        content: "Welcome, teacher! Your dashboard provides a snapshot of your assigned classes, total number of students, and any assignments that need grading. Use the sidebar to navigate to your gradebook or classes."
    },
    "/teacher/classes": {
        title: "My Classes",
        content: "This page lists all the classes and subjects you are assigned to teach. Click on any class to view the student roster and other class-specific details."
    },
    "/teacher/grades": {
        title: "Gradebook",
        content: "The gradebook is where you manage student scores. Select a course, section, and quarter from the dropdowns to view the students. Click 'Manage' to enter or update detailed assessment scores for each student."
    },
    "/teacher/messaging": {
        title: "Teacher Messaging",
        content: "Use this secure messaging portal to communicate directly with your students. Conversations are organized by student. Simply click on a student's name to start or continue a conversation."
    }
};
