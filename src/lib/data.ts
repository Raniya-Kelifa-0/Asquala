
import type { Course, User, UserProgress, Grade, Quiz, ScheduleEvent, Attendance, GradebookEntry, SchoolGrade, Exam, Announcement } from './types';

export const user: User = {
  id: 'user-1',
  name: 'Alex Johnson',
  email: 'learner@example.com',
  avatarUrl: 'https://placehold.co/100x100.png',
  role: 'Student',
  studentId: 'ASQ-001',
  grade: 'Grade 9',
  section: 'A',
  attendancePercentage: 95,
  averageScore: 88,
  feeStatus: 'Paid',
  homeroomTeacher: 'Dr. Evelyn Reed',
};

const teachers: User[] = [
  { 
    id: 'user-2', 
    name: 'Dr. Evelyn Reed', 
    email: 'e.reed@example.com', 
    avatarUrl: 'https://placehold.co/100x100.png', 
    role: 'Teacher',
    teacherId: 'T-001',
    subjects: ['Physics', 'Chemistry'],
    classesTaught: ['Grade 9A', 'Grade 9B', 'Grade 11 Natural Science'],
  },
  { 
    id: 'user-6', 
    name: 'Mr. David Chen', 
    email: 'd.chen@example.com', 
    avatarUrl: 'https://placehold.co/100x100.png', 
    role: 'Teacher',
    teacherId: 'T-002',
    subjects: ['Computer Science', 'Mathematics'],
    classesTaught: ['Grade 11 Natural Science', 'Grade 12 Natural Science'],
  },
];

const students: User[] = [
  user,
  { 
    id: 'user-3', 
    name: 'Samuel Green', 
    email: 's.green@example.com', 
    avatarUrl: 'https://placehold.co/100x100.png', 
    role: 'Student',
    studentId: 'ASQ-002',
    grade: 'Grade 9',
    section: 'A',
    attendancePercentage: 85,
    averageScore: 76,
    feeStatus: 'Pending',
    homeroomTeacher: 'Dr. Evelyn Reed',
  },
  { 
    id: 'user-4', 
    name: 'Maria Garcia', 
    email: 'm.garcia@example.com', 
    avatarUrl: 'https://placehold.co/100x100.png', 
    role: 'Student',
    studentId: 'ASQ-003',
    grade: 'Grade 11',
    section: 'Natural Science',
    attendancePercentage: 99,
    averageScore: 92,
    feeStatus: 'Paid',
    homeroomTeacher: 'Mr. David Chen',
  },
  {
    id: 'user-7',
    name: 'Chinwe Okoro',
    email: 'c.okoro@example.com',
    avatarUrl: 'https://placehold.co/100x100.png',
    role: 'Student',
    studentId: 'ASQ-004',
    grade: 'Grade 8',
    section: 'B',
    attendancePercentage: 91,
    averageScore: 85,
    feeStatus: 'Paid',
    homeroomTeacher: 'Dr. Evelyn Reed',
  },
  {
    id: 'user-8',
    name: 'Liam Smith',
    email: 'l.smith@example.com',
    avatarUrl: 'https://placehold.co/100x100.png',
    role: 'Student',
    studentId: 'ASQ-005',
    grade: 'Grade 12',
    section: 'Social Science',
    attendancePercentage: 78,
    averageScore: 68,
    feeStatus: 'Overdue',
    homeroomTeacher: 'Mr. David Chen',
  },
];

export const users: User[] = [
  ...teachers,
  ...students,
  { 
    id: 'user-5', 
    name: 'Admin User', 
    email: 'admin@example.com', 
    avatarUrl: 'https://placehold.co/100x100.png', 
    role: 'Admin' 
  },
];

export const userProgress: UserProgress = {
    enrolledCourseIds: ['cs101', 'phy101', 'art101', 'math202'],
    completedLessonIds: {
        'cs101': ['cs101-1', 'cs101-2'],
        'phy101': ['phy101-1'],
    },
};

export const courses: Course[] = [
  {
    id: 'cs101',
    title: 'Introduction to Computer Science',
    description: 'Learn the fundamentals of programming and computer science. This course covers algorithms, data structures, and more.',
    category: 'Computer Science',
    image: 'https://placehold.co/600x400.png',
    lessons: [
      { id: 'cs101-1', title: 'Welcome to CS101', content: 'This is the introductory lesson...' },
      { id: 'cs101-2', title: 'Variables and Data Types', content: 'Learn about different data types like integers, strings, and booleans...' },
      { id: 'cs101-3', title: 'Control Structures', content: 'Understand if-statements, loops, and functions...' },
      { id: 'cs101-4', title: 'Basic Algorithms', content: 'Explore fundamental algorithms like sorting and searching...' },
    ],
  },
  {
    id: 'phy101',
    title: 'Fundamentals of Physics',
    description: 'Explore the basic principles of classical mechanics, thermodynamics, and electromagnetism.',
    category: 'Science',
    image: 'https://placehold.co/600x400.png',
    lessons: [
      { id: 'phy101-1', title: 'Introduction to Mechanics', content: 'Learn about Newton\'s laws of motion...' },
      { id: 'phy101-2', title: 'Work and Energy', content: 'Understand the concepts of kinetic and potential energy...' },
      { id: 'phy101-3', title: 'Thermodynamics', content: 'Explore the laws of thermodynamics...' },
    ],
  },
  {
    id: 'art101',
    title: 'History of Modern Art',
    description: 'A journey through the major art movements of the 20th century, from Cubism to Pop Art.',
    category: 'Arts & Humanities',
    image: 'https://placehold.co/600x400.png',
    lessons: [
        { id: 'art101-1', title: 'The Rise of Modernism', content: 'An overview of the cultural shifts that led to modern art...' },
        { id: 'art101-2', title: 'Cubism and Picasso', content: 'Explore the revolutionary style of Cubism...' },
        { id: 'art101-3', title: 'Surrealism and Dreams', content: 'Dive into the subconscious with Surrealist artists...' },
        { id: 'art101-4', title: 'Abstract Expressionism', content: 'Discover the bold and emotional works of the New York School...' },
    ],
  },
  {
    id: 'math202',
    title: 'Linear Algebra',
    description: 'Learn about vector spaces, matrices, and linear transformations. Essential for many fields in science and engineering.',
    category: 'Mathematics',
    image: 'https://placehold.co/600x400.png',
    lessons: [
        { id: 'math202-1', title: 'Vectors and Spaces', content: 'Introduction to vector spaces and linear combinations...' },
        { id: 'math202-2', title: 'Matrix Operations', content: 'Learn how to add, subtract, and multiply matrices...' },
        { id: 'math202-3', title: 'Determinants', content: 'Calculate determinants and understand their properties...' },
    ],
  },
];

export const schoolStructure: SchoolGrade[] = [
  {
    id: 'grade-8',
    name: 'Grade 8',
    sections: [
      {
        id: 'sec-8a',
        name: 'A',
        homeroomTeacher: 'Dr. Evelyn Reed',
        subjects: [
          { id: 'PHY-8', name: 'Physics', teacher: 'Dr. Evelyn Reed' },
          { id: 'CHEM-8', name: 'Chemistry', teacher: 'Dr. Evelyn Reed' },
          { id: 'BIO-8', name: 'Biology', teacher: 'Dr. Evelyn Reed' },
        ],
      },
    ],
  },
  {
    id: 'grade-9',
    name: 'Grade 9',
    sections: [
      {
        id: 'sec-9a',
        name: 'A',
        homeroomTeacher: 'Dr. Evelyn Reed',
        subjects: [
          { id: 'PHY-9', name: 'Physics', teacher: 'Dr. Evelyn Reed' },
          { id: 'CHEM-9', name: 'Chemistry', teacher: 'Dr. Evelyn Reed' },
        ],
      },
    ],
  },
  {
    id: 'grade-12',
    name: 'Grade 12',
    sections: [
      {
        id: 'sec-12-ns',
        name: 'Natural Science',
        homeroomTeacher: 'Mr. David Chen',
        subjects: [
          { id: 'CS-12', name: 'Advanced CS', teacher: 'Mr. David Chen' },
          { id: 'MATH-12', name: 'Calculus II', teacher: 'Mr. David Chen' },
        ],
      },
       {
        id: 'sec-12-ss',
        name: 'Social Science',
        homeroomTeacher: 'Mr. David Chen',
        subjects: [
          { id: 'HIST-12', name: 'History', teacher: 'Mr. David Chen' },
          { id: 'GEO-12', name: 'Geography', teacher: 'Mr. David Chen' },
        ],
      },
    ],
  },
];


export const grades: Grade[] = [
  { courseId: 'cs101', courseTitle: 'Introduction to Computer Science', grade: 'A-', quarter: 'Quarter 1' },
  { courseId: 'phy101', courseTitle: 'Fundamentals of Physics', grade: 'B+', quarter: 'Quarter 1' },
  { courseId: 'cs101', courseTitle: 'Introduction to Computer Science', grade: 'A', quarter: 'Quarter 2' },
  { courseId: 'phy101', courseTitle: 'Fundamentals of Physics', grade: 'A-', quarter: 'Quarter 2' },
  { courseId: 'art101', courseTitle: 'History of Modern Art', grade: 'A', quarter: 'Quarter 3' },
  { courseId: 'math202', courseTitle: 'Linear Algebra', grade: 'B', quarter: 'Quarter 3' },
  { courseId: 'art101', courseTitle: 'History of Modern Art', grade: 'A+', quarter: 'Quarter 4' },
  { courseId: 'math202', courseTitle: 'Linear Algebra', grade: 'A-', quarter: 'Quarter 4' },
];

export const quizzes: Quiz[] = [
  { id: 'q1', title: 'Quiz 1: Variables', courseTitle: 'Introduction to Computer Science', dueDate: new Date('2024-08-15'), questions: 10 },
  { id: 'q2', title: 'Midterm Exam', courseTitle: 'Fundamentals of Physics', dueDate: new Date('2024-08-22'), questions: 25 },
  { id: 'q3', title: 'Quiz 2: Control Structures', courseTitle: 'Introduction to Computer Science', dueDate: new Date('2024-09-01'), questions: 15 },
];

export const exams: Exam[] = [
  { id: 'exam-1', name: 'Grade 8 Regional Exam', grade: 'Grade 8', section: 'A', subject: 'General Science', startDate: new Date('2024-06-15'), endDate: new Date('2024-06-15'), status: 'Scheduled' },
  { id: 'exam-2', name: 'Grade 8 Regional Exam', grade: 'Grade 8', section: 'B', subject: 'Mathematics', startDate: new Date('2024-06-16'), endDate: new Date('2024-06-16'), status: 'Scheduled' },
  { id: 'exam-3', name: 'ESSLE (Grade 12 National Exam)', grade: 'Grade 12', section: 'Natural Science', subject: 'Physics', startDate: new Date('2025-07-10'), endDate: new Date('2025-07-10'), status: 'Scheduled' },
  { id: 'exam-4', name: 'Quarter 1 Test', grade: 'Grade 9', section: 'A', subject: 'Chemistry', startDate: new Date('2024-09-20'), endDate: new Date('2024-09-20'), status: 'Completed' },
  { id: 'exam-5', name: 'ESSLE (Grade 12 National Exam)', grade: 'Grade 12', section: 'Social Science', subject: 'History', startDate: new Date('2025-07-11'), endDate: new Date('2025-07-11'), status: 'Scheduled' },
];

export const schedule: ScheduleEvent[] = [
    { id: 'e1', title: 'CS101 Lecture', date: new Date('2024-08-12T10:00:00'), type: 'lecture' },
    { id: 'e2', title: 'PHY101 Lab', date: new Date('2024-08-13T14:00:00'), type: 'lecture' },
    { id: 'e3', title: 'CS101 Midterm', date: new Date('2024-09-20T10:00:00'), type: 'exam' },
    { id: 'e4', title: 'Public Holiday', date: new Date('2024-09-02'), type: 'holiday' },
];

export const attendance: Attendance[] = [
  { courseId: 'cs101', courseTitle: 'Introduction to Computer Science', present: 28, absent: 2, totalClasses: 30 },
  { courseId: 'phy101', courseTitle: 'Fundamentals of Physics', present: 25, absent: 5, totalClasses: 30 },
  { courseId: 'art101', courseTitle: 'History of Modern Art', present: 30, absent: 0, totalClasses: 30 },
];

export const gradebookData: GradebookEntry[] = [
    { studentId: 'user-1', courseId: 'cs101', grade: 'A-' },
    { studentId: 'user-3', courseId: 'cs101', grade: 'B' },
    { studentId: 'user-4', courseId: 'cs101', grade: 'C+' },
    { studentId: 'user-1', courseId: 'phy101', grade: 'B+' },
    { studentId: 'user-3', courseId: 'phy101', grade: 'A' },
];

export let announcements: Announcement[] = [
  {
    id: 'ann-1',
    title: 'Parent-Teacher Conference',
    content: 'The quarterly parent-teacher conference will be held next Saturday. Please sign up for a time slot with your child\'s homeroom teacher.',
    date: new Date('2024-10-20'),
  },
  {
    id: 'ann-2',
    title: 'School Holiday Announcement',
    content: 'The school will be closed this coming Friday for a national holiday. Classes will resume on Monday.',
    date: new Date('2024-10-15'),
  }
];


export const getCourseById = (id: string) => courses.find(course => course.id === id);
export const getLessonById = (course: Course, lessonId: string) => course.lessons.find(lesson => lesson.id === lessonId);
