
import type { Course, User, UserProgress, Grade, Quiz, ScheduleEvent, GradebookEntry, SchoolGrade, Exam, Announcement, ReportCardStatus, Message } from './types';

export const schoolName = "Asquala Int. Academy";

export const user: User = {
  id: 'user-1',
  name: 'Mohammed',
  email: 'learner@example.com',
  avatarUrl: '/asq.png',
  role: 'Student',
  studentId: 'ASQ-001',
  grade: 'Grade 6',
  section: 'A',
  averageScore: 88,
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
    classesTaught: ['Grade 8A', 'Grade 8B', 'Grade 9A'],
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
    grade: 'Grade 8',
    section: 'A',
    averageScore: 76,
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
    averageScore: 92,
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
    averageScore: 85,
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
    averageScore: 68,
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
    enrolledCourseIds: ['eng6', 'math6', 'envsci6', 'amh6'],
    completedLessonIds: {
        'eng6': ['eng6-1'],
        'math6': ['math6-1', 'math6-2'],
    },
};

export const courses: Course[] = [
  {
    id: 'eng6',
    title: 'English for Grade 6',
    description: 'Develop your English language skills, including reading, writing, and comprehension, as per the Grade 6 curriculum.',
    category: 'Languages',
    image: 'https://picsum.photos/600/400',
    lessons: [
      { id: 'eng6-1', title: 'Reading Comprehension', content: 'Learn to analyze texts and understand their meaning...' },
      { id: 'eng6-2', title: 'Grammar and Punctuation', content: 'Master the rules of English grammar...' },
      { id: 'eng6-3', title: 'Creative Writing', content: 'Express your ideas through stories and poems...' },
    ],
  },
  {
    id: 'math6',
    title: 'Mathematics for Grade 6',
    description: 'Covering key mathematical concepts for Grade 6, including arithmetic, geometry, and basic algebra.',
    category: 'Mathematics',
    image: 'https://picsum.photos/600/400',
    lessons: [
      { id: 'math6-1', title: 'Advanced Arithmetic', content: 'Working with fractions, decimals, and percentages...' },
      { id: 'math6-2', title: 'Introduction to Geometry', content: 'Learn about shapes, angles, and measurements...' },
      { id: 'math6-3', title: 'Problem Solving', content: 'Apply mathematical concepts to solve real-world problems...' },
    ],
  },
  {
    id: 'envsci6',
    title: 'Environmental Science for Grade 6',
    description: 'Explore the natural world, ecosystems, and the importance of environmental conservation.',
    category: 'Science',
    image: 'https://picsum.photos/600/400',
    lessons: [
        { id: 'envsci6-1', title: 'Ecosystems and Biomes', content: 'Learn about different types of ecosystems...' },
        { id: 'envsci6-2', title: 'The Water Cycle', content: 'Understand the process of evaporation, condensation, and precipitation...' },
        { id: 'envsci6-3', title: 'Conservation', content: 'Learn why it is important to protect our planet...' },
    ],
  },
  {
    id: 'amh6',
    title: 'Amharic for Grade 6',
    description: 'Enhance your Amharic language proficiency through reading, writing, and grammar exercises.',
    category: 'Languages',
    image: 'https://picsum.photos/600/400',
    lessons: [
        { id: 'amh6-1', title: 'Advanced Reading', content: 'Analyze complex Amharic texts...' },
        { id: 'amh6-2', title: 'Writing Skills', content: 'Practice writing essays and formal letters...' },
    ],
  },
  {
    id: 'cs101',
    title: 'Introduction to Computer Science',
    description: 'Learn the fundamentals of programming and computer science. This course covers algorithms, data structures, and more.',
    category: 'Computer Science',
    image: 'https://picsum.photos/600/400',
    lessons: [
      { id: 'cs101-1', title: 'Welcome to CS101', content: 'This is the introductory lesson...' },
      { id: 'cs101-2', title: 'Variables and Data Types', content: 'Learn about different data types like integers, strings, and booleans...' },
    ],
  },
];

const curriculum = {
  "Grade 1": { subjects: ["Afaan Oromo", "Amharic", "English", "Mathematics", "Environmental Science", "Social Studies", "Art & Music", "Health & Physical Education"] },
  "Grade 2": { subjects: ["Afaan Oromo", "Amharic", "English", "Mathematics", "Environmental Science", "Social Studies", "Art & Music", "Health & Physical Education"] },
  "Grade 3": { subjects: ["Afaan Oromo", "Amharic", "English", "Mathematics", "Environmental Science", "Social Studies", "Art & Music", "Health & Physical Education"] },
  "Grade 4": { subjects: ["Afaan Oromo", "Amharic", "English", "Mathematics", "Environmental Science", "Social Studies", "Art & Music", "Health & Physical Education"] },
  "Grade 5": { subjects: ["Afaan Oromo", "Amharic", "English", "Mathematics", "General Science", "Social Studies", "Citizenship & Ethics", "Information Technology", "Art & Music", "Health & Physical Education", "Vocational & Technical Education"] },
  "Grade 6": { subjects: ["Afaan Oromo", "Amharic", "English", "Mathematics", "General Science", "Social Studies", "Citizenship & Ethics", "Information Technology", "Art & Music", "Health & Physical Education", "Vocational & Technical Education"] },
  "Grade 7": { subjects: ["Afaan Oromo", "Amharic", "English", "Mathematics", "General Science", "Social Studies", "Citizenship & Ethics", "Information Technology", "Art & Music", "Health & Physical Education", "Vocational & Technical Education"] },
  "Grade 8": { subjects: ["Afaan Oromo", "Amharic", "English", "Mathematics", "General Science", "Social Studies", "Citizenship & Ethics", "Information Technology", "Art & Music", "Health & Physical Education", "Vocational & Technical Education"] },
  "Grade 9": { subjects: ["Afaan Oromo", "Amharic", "English", "Mathematics", "Physics", "Chemistry", "Biology", "Geography", "History", "Civics & Ethical Education", "Economics", "Information Technology", "Health & Physical Education", "Vocational & Technical Education"] },
  "Grade 10": { subjects: ["Afaan Oromo", "Amharic", "English", "Mathematics", "Physics", "Chemistry", "Biology", "Geography", "History", "Civics & Ethical Education", "Economics", "Information Technology", "Health & Physical Education", "Vocational & Technical Education"] },
  "Grade 11 (Natural Science Stream)": { subjects: ["Afaan Oromo", "Amharic", "English", "Mathematics", "Physics", "Chemistry", "Biology", "Information Technology", "Health & Physical Education"] },
  "Grade 11 (Social Science Stream)": { subjects: ["Afaan Oromo", "Amharic", "English", "Mathematics", "Geography", "History", "Economics", "Civics & Ethical Education", "Information Technology", "Health & Physical Education"] },
  "Grade 12 (Natural Science Stream)": { subjects: ["Afaan Oromo", "Amharic", "English", "Mathematics", "Physics", "Chemistry", "Biology", "Information Technology", "Health & Physical Education"] },
  "Grade 12 (Social Science Stream)": { subjects: ["Afaan Oromo", "Amharic", "English", "Mathematics", "Geography", "History", "Economics", "Civics & Ethical Education", "Information Technology", "Health & Physical Education"] }
};

const transformCurriculumToSchoolStructure = (curriculumData: typeof curriculum): SchoolGrade[] => {
  const gradeMap: { [grade: string]: SchoolGrade } = {};

  Object.entries(curriculumData).forEach(([gradeName, { subjects }]) => {
    const gradeMatch = gradeName.match(/Grade (\d+)/);
    if (!gradeMatch) return;
    const gradeNumber = gradeMatch[1];
    const gradeId = `grade-${gradeNumber}`;
    const gradeKey = `Grade ${gradeNumber}`;
    const sectionName = gradeName.includes("Stream") ? gradeName.split('(')[1].replace(')', '') : 'A';
    const sectionId = `sec-${gradeNumber}-${sectionName.toLowerCase().replace(/\s/g, '-')}`;

    if (!gradeMap[gradeKey]) {
      gradeMap[gradeKey] = {
        id: gradeId,
        name: gradeKey,
        sections: [],
      };
    }

    gradeMap[gradeKey].sections.push({
      id: sectionId,
      name: sectionName,
      homeroomTeacher: 'Not Assigned',
      subjects: subjects.map(subjectName => ({
        id: subjectName.slice(0, 4).toUpperCase() + `-${gradeNumber}`,
        name: subjectName,
        teacher: 'Not Assigned',
      })),
    });
  });

  return Object.values(gradeMap);
};


export const schoolStructure: SchoolGrade[] = transformCurriculumToSchoolStructure(curriculum);

export const grades: Grade[] = [
  { courseId: 'eng6', courseTitle: 'English for Grade 6', grade: 92, quarter: 'Quarter 1' },
  { courseId: 'math6', courseTitle: 'Mathematics for Grade 6', grade: 88, quarter: 'Quarter 1' },
  { courseId: 'envsci6', courseTitle: 'Environmental Science for Grade 6', grade: 95, quarter: 'Quarter 1' },
  { courseId: 'amh6', courseTitle: 'Amharic for Grade 6', grade: 91, quarter: 'Quarter 1' },

  { courseId: 'eng6', courseTitle: 'English for Grade 6', grade: 89, quarter: 'Quarter 2' },
  { courseId: 'math6', courseTitle: 'Mathematics for Grade 6', grade: 91, quarter: 'Quarter 2' },
  { courseId: 'envsci6', courseTitle: 'Environmental Science for Grade 6', grade: 94, quarter: 'Quarter 2' },
  { courseId: 'amh6', courseTitle: 'Amharic for Grade 6', grade: 88, quarter: 'Quarter 2' },
];

export const reportCardStatus: ReportCardStatus = {
  'Quarter 1': true, // Approved by teacher
  'Quarter 2': false, // Pending approval
};

export const quizzes: Quiz[] = [
  // Quarter 1
  { id: 'q1', title: 'Chapter 1 Review', courseTitle: 'Mathematics for Grade 6', dueDate: new Date('2024-09-15'), questions: 15, quarter: 'Quarter 1', type: 'Quiz' },
  { id: 'q7', title: 'Fractions Practice', courseTitle: 'Mathematics for Grade 6', dueDate: new Date('2024-09-28'), questions: 10, quarter: 'Quarter 1', type: 'Practice Test' },
  { id: 'q2', title: 'Grammar Practice', courseTitle: 'English for Grade 6', dueDate: new Date('2024-09-20'), questions: 20, quarter: 'Quarter 1', type: 'Practice Test' },
  { id: 'q3', title: 'Mid-term Exam Prep', courseTitle: 'Environmental Science for Grade 6', dueDate: new Date('2024-10-01'), questions: 30, quarter: 'Quarter 1', type: 'Practice Test' },
  
  // Quarter 2
  { id: 'q4', title: 'Verb Conjugation', courseTitle: 'Amharic for Grade 6', dueDate: new Date('2024-11-10'), questions: 15, quarter: 'Quarter 2', type: 'Quiz' },
  { id: 'q5', title: 'Geometry Basics', courseTitle: 'Mathematics for Grade 6', dueDate: new Date('2024-11-25'), questions: 10, quarter: 'Quarter 2', type: 'Quiz' },
  { id: 'q6', title: 'End of Quarter Review', courseTitle: 'English for Grade 6', dueDate: new Date('2024-12-05'), questions: 40, quarter: 'Quarter 2', type: 'Practice Test' },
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

export const gradebookData: GradebookEntry[] = [
    { studentId: 'user-1', courseId: 'eng6', grade: 92 },
    { studentId: 'user-1', courseId: 'math6', grade: 88 },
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

export const messages: Message[] = [
  {
    id: 'msg-1',
    senderId: 'user-2', // Dr. Evelyn Reed
    recipientId: 'user-3', // Samuel Green
    text: "Hi Samuel, just a reminder about the upcoming physics test on Friday. Let me know if you have any questions!",
    timestamp: new Date('2024-10-22T10:00:00Z'),
  },
  {
    id: 'msg-2',
    senderId: 'user-3', // Samuel Green
    recipientId: 'user-2', // Dr. Evelyn Reed
    text: "Thanks, Dr. Reed. I was wondering if we could go over the chapter on optics again?",
    timestamp: new Date('2024-10-22T10:05:00Z'),
  },
   {
    id: 'msg-3',
    senderId: 'user-2', // Dr. Evelyn Reed
    recipientId: 'user-1', // Mohammed
    text: "Hello Mohammed, I've reviewed your latest essay. Excellent work on the introduction, it really captures the reader's attention. Let's work on developing the conclusion a bit more.",
    timestamp: new Date('2024-10-21T14:30:00Z'),
  },
];


export const getCourseById = (id: string) => courses.find(course => course.id === id);
export const getLessonById = (course: Course, lessonId: string) => course.lessons.find(lesson => lesson.id === lessonId);
