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
};

export type User = {
  name: string;
  email: string;
  avatarUrl: string;
};

export type UserProgress = {
  completedLessonIds: { [courseId: string]: string[] };
  enrolledCourseIds: string[];
}

export type Grade = {
  courseId: string;
  courseTitle: string;
  grade: string;
  semester: string;
};

export type Quiz = {
  id: string;
  title: string;
  courseTitle: string;
  dueDate: Date;
  questions: number;
};

export type ScheduleEvent = {
  id: string;
  title: string;
  date: Date;
  type: 'lecture' | 'exam' | 'holiday';
};

export type Attendance = {
  courseId: string;
  courseTitle: string;
  present: number;
  absent: number;
  totalClasses: number;
};
