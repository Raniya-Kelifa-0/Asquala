

export type Lesson = {
  id: string;
  title: string;
  content: string;
};

export type Course = {
  id: string;
  title: string;
  description: string;
  category: string;
  lessons: Lesson[];
  image: string;
  grade?: string | number;
};

export type ClassDetails = Course & {
    students: User[];
    schedule: ScheduleEvent[];
};

export type User = {
  id: string;
  name: string;
  email: string | null;
  avatarurl: string | null;
  role: 'student' | 'teacher' | 'admin';
  // Student-specific fields
  studentid?: string;
  grade?: string;
  section?: string;
  attendancepercentage?: number;
  averagescore?: number;
  feestatus?: string;
  parentContact?: string;
  homeroomteacher?: string | boolean;
  guardian_phone_number?: string | string[];
  username?: string;
  // Teacher-specific fields
  teacherid?: string;
  subjects?: string[] | string;
  classestaught?: string[] | string;
  phone_number?: string;
  homeroom_grade?: string;
  homeroom_section?: string;
};

export type UserProgress = {
  completedLessonIds: { [courseId: string]: string[] };
  enrolledCourseIds: string[];
}

export type Grade = {
  courseId?: string; // made optional
  courseTitle?: string; // made optional
  grade: number;
  quarter: string;
  userid?: string; // added from backend schema
  courseid?: string; // added from backend schema
};

export type ReportCardStatus = {
  [quarter: string]: boolean;
};

export type Quiz = {
  id: string;
  title: string;
  courseTitle: string;
  dueDate: Date;
  questions: number;
  quarter: string;
  type: 'Quiz' | 'Practice Test';
};

export type ScheduleEvent = {
  id: string;
  title: string;
  date: Date;
  type: 'lecture' | 'exam' | 'holiday' | 'event';
  description?: string;
};

export type GradebookEntry = {
    studentId: string;
    courseId: string;
    grade: number | null;
};

export type Exam = {
  id: string;
  name: string;
  grade: string;
  section: string;
  subject: string | string[];
  startDate: Date;
  endDate: Date;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
};

export type Announcement = {
  id: string;
  title: string;
  content: string;
  date: Date;
};

export type Message = {
  id: string;
  senderId: string;
  recipientId: string;
  text: string;
  timestamp: Date;
};

// Types for School Structure
export type Subject = {
  id: string;
  name: string;
  teacher: string;
};

export type Section = {
  id: string;
  name: string;
  homeroomTeacher: string;
  subjects: Subject[];
};

export type SchoolGrade = {
  id:string;
  name: string;
  sections: Section[];
};

// Types for Calendar
export type Holiday = {
  name: string;
  amharic_name: string;
  date: Date;
};

export type CalendarEvent = {
  id: string;
  title: string;
  description: string | null;
  start_date: string;
  end_date: string | null;
  type: string;
  is_all_day: boolean;
  audience: string;
  academic_year: string;
};

// Types for detailed grading
export type Assessment = {
    assessment_id: string;
    courseid: string;
    assessment_name: string;
    max_score: number;
    quarter: string;
};

export type StudentAssessment = {
    student_assessment_id: string;
    userid: string;
    assessment_id: string;
    student_score: number;
};
    

    

    
