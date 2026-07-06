
export type Lesson = {
  id: string;
  title: string;
  pages?: string[];
  content?: string;
};

export type ModelExam = {
  id: string;
  title: string;
  file: string;
};

export type Course = {
  id: string;
  title: string;
  description: string;
  category: string;
  lessons: Lesson[];
  image: string;
  grade?: string | number;
  modelExams?: ModelExam[];
  stream?: 'Natural' | 'Social' | 'Common';
};

export type User = {
  id: string;
  name: string;
  email: string | null;
  username?: string;
  avatarurl: string | null;
  role: 'student' | 'teacher' | 'admin' | 'parent';
  registrationDate?: string;
  // Tutor Marketplace specific fields
  bio?: string;
  hourlyRate?: number;
  verifiedByFayda?: boolean;
  faydaId?: string;
  rating?: number;
  yearsOfExperience?: number;
  // Student-specific fields
  studentid?: string;
  grade?: string;
  section?: string;
  attendancepercentage?: number;
  averagescore?: number;
  feestatus?: string;
  homeroomTeacher?: string;
  guardian_phone_number?: string[];
  // Teacher-specific fields
  teacherid?: string;
  subjects?: string[];
  classestaught?: string[];
  phone_number?: string;
  homeroom_grade?: string;
  homeroom_section?: string;
  // Parent-specific fields
  childrenIds?: string[];
};

export type UserProgress = {
  completedLessonIds: { [courseId: string]: string[] };
  enrolledCourseIds: string[];
}

export type Grade = {
  userid: string;
  courseid: string;
  courseTitle: string;
  grade: number;
  percentage: string;
  quarter: string;
};

export type ReportCardStatus = {
  [quarter: string]: boolean;
};

export type QuizQuestion = {
  id: string;
  questionText: string;
  options: string[];
  correctAnswer: string;
};

export type Quiz = {
  id: string;
  title: string;
  courseTitle: string;
  dueDate: Date;
  questions: QuizQuestion[];
  quarter: string;
  type: 'Quiz' | 'Practice Test';
};

export type ScheduleEvent = {
  id: string;
  title: string;
  date: Date;
  endDate?: Date;
  type: 'lecture' | 'exam' | 'holiday' | 'school_event' | 'event' | 'academic';
  description?: string;
  is_all_day?: boolean;
  audience?: string;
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
  senderid: string;
  recipientid: string;
  text: string;
  timestamp: Date;
};

// Types for Calendar
export type Holiday = {
  name: string;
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
