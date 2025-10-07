import type { Course, User, UserProgress, Grade, Quiz, Exam, Announcement, ReportCardStatus, Message } from './types';

export const schoolName = process.env.SCHOOL_NAME || "Asquala Int. Academy";

// --- USERS ---
const admin: User = { 
  id: 'user-5', 
  name: 'Admin User', 
  email: 'admin@asquala.edu',
  username: 'admin',
  avatarurl: 'https://api.dicebear.com/8.x/initials/svg?seed=Admin%20User', 
  role: 'admin',
  registrationDate: '2024-01-01T10:00:00Z',
};

const teachers: User[] = [
  { 
    id: 'user-2', 
    name: 'Abebe Tsegaye', 
    email: 'a.tsegaye@asquala.edu',
    username: 'a.tsegaye',
    avatarurl: 'https://api.dicebear.com/8.x/initials/svg?seed=Abebe%20Tsegaye', 
    role: 'teacher',
    teacherid: 'T-001',
    subjects: ['Physics', 'Chemistry', 'General Science'],
    classestaught: ['Grade 8', 'Grade 9'],
    phone_number: '0911223344',
    homeroom_grade: 'Grade 8',
    homeroom_section: 'A',
    registrationDate: '2024-03-15T11:30:00Z',
  },
  { 
    id: 'user-6', 
    name: 'Solomon Girma', 
    email: 's.girma@asquala.edu', 
    username: 's.girma',
    avatarurl: 'https://api.dicebear.com/8.x/initials/svg?seed=Solomon%20Girma', 
    role: 'teacher',
    teacherid: 'T-002',
    subjects: ['Computer Science', 'Mathematics'],
    classestaught: ['Grade 11', 'Grade 12'],
    phone_number: '0922334455',
    homeroom_grade: 'Grade 11',
    homeroom_section: 'Natural Science',
    registrationDate: '2024-02-20T09:00:00Z',
  },
  {
    id: 'user-9',
    name: 'Fatuma Ahmed',
    email: 'f.ahmed@asquala.edu',
    username: 'f.ahmed',
    avatarurl: 'https://api.dicebear.com/8.x/initials/svg?seed=Fatuma%20Ahmed',
    role: 'teacher',
    teacherid: 'T-003',
    subjects: ['English', 'Social Studies', 'History'],
    classestaught: ['Grade 6', 'Grade 7'],
    phone_number: '0933445566',
    homeroom_grade: 'Grade 6',
    homeroom_section: 'A',
    registrationDate: '2024-04-01T14:00:00Z',
  }
];

const students: User[] = [
  { 
    id: 'user-1',
    name: 'Eyob Tesfaye',
    email: 'e.tesfaye@asquala.edu',
    username: 'eyob',
    avatarurl: 'https://api.dicebear.com/8.x/initials/svg?seed=Eyob%20Tesfaye',
    role: 'student',
    studentid: 'ASQ-001',
    grade: 'Grade 6',
    section: 'A',
    averagescore: 88,
    homeroomteacher: 'Fatuma Ahmed',
    guardian_phone_number: ['0912345678'],
    registrationDate: '2024-09-01T08:00:00Z',
  },
  { 
    id: 'user-3', 
    name: 'Genet Kebede', 
    email: 'g.kebede@asquala.edu', 
    username: 'genet',
    avatarurl: 'https://api.dicebear.com/8.x/initials/svg?seed=Genet%20Kebede', 
    role: 'student',
    studentid: 'ASQ-002',
    grade: 'Grade 8',
    section: 'A',
    averagescore: 76,
    homeroomteacher: 'Abebe Tsegaye',
    guardian_phone_number: ['0912345679'],
    registrationDate: '2024-09-02T09:15:00Z',
  },
  { 
    id: 'user-4', 
    name: 'Liya Tadesse', 
    email: 'l.tadesse@asquala.edu', 
    username: 'liya',
    avatarurl: 'https://api.dicebear.com/8.x/initials/svg?seed=Liya%20Tadesse', 
    role: 'student',
    studentid: 'ASQ-003',
    grade: 'Grade 11',
    section: 'Natural Science',
    averagescore: 92,
    homeroomteacher: 'Solomon Girma',
    guardian_phone_number: ['0912345680'],
    registrationDate: '2024-09-03T10:00:00Z',
  },
  {
    id: 'user-7',
    name: 'Dawit Lemma',
    email: 'd.lemma@asquala.edu',
    username: 'dawit',
    avatarurl: 'https://api.dicebear.com/8.x/initials/svg?seed=Dawit%20Lemma',
    role: 'student',
    studentid: 'ASQ-004',
    grade: 'Grade 8',
    section: 'B',
    averagescore: 85,
    homeroomteacher: 'Abebe Tsegaye',
    guardian_phone_number: ['0912345681'],
    registrationDate: '2024-09-04T11:00:00Z',
  },
  {
    id: 'user-8',
    name: 'Hanna Berhanu',
    email: 'h.berhanu@asquala.edu',
    username: 'hanna',
    avatarurl: 'https://api.dicebear.com/8.x/initials/svg?seed=Hanna%20Berhanu',
    role: 'student',
    studentid: 'ASQ-005',
    grade: 'Grade 12',
    section: 'Social Science',
    averagescore: 68,
    homeroomteacher: 'Solomon Girma',
    guardian_phone_number: ['0912345682'],
    registrationDate: '2024-09-05T13:45:00Z',
  },
];

export let users: User[] = [...teachers, ...students, admin];
export let user = users.find(u => u.role === 'student')!; // Default user for some components

// --- COURSES & PROGRESS ---
export const courses: Course[] = [
  {
    id: 'eng6', grade: 6, title: 'English', description: 'Develop English skills.', category: 'Languages', image: 'https://picsum.photos/seed/eng6/600/400',
    lessons: [{ id: 'eng6-1', title: 'Reading Comprehension', content: '...' }, { id: 'eng6-2', title: 'Grammar', content: '...' }],
  },
  {
    id: 'math6', grade: 6, title: 'Mathematics', description: 'Key mathematical concepts.', category: 'Mathematics', image: 'https://picsum.photos/seed/math6/600/400',
    lessons: [{ id: 'math6-1', title: 'Arithmetic', content: '...' }, { id: 'math6-2', title: 'Geometry', content: '...' }],
  },
  {
    id: 'sci6', grade: 6, title: 'General Science', description: 'Explore the natural world.', category: 'Science', image: 'https://picsum.photos/seed/sci6/600/400',
    lessons: [{ id: 'sci6-1', title: 'Ecosystems', content: '...' }],
  },
  {
    id: 'ss6', grade: 6, title: 'Social Studies', description: 'Learn about societies.', category: 'Social Studies', image: 'https://picsum.photos/seed/ss6/600/400',
    lessons: [{ id: 'ss6-1', title: 'Ancient Civilizations', content: '...' }],
  },
  {
    id: 'phy8', grade: 8, title: 'Physics', description: 'Fundamentals of physics.', category: 'Science', image: 'https://picsum.photos/seed/phy8/600/400',
    lessons: [{ id: 'phy8-1', title: 'Newton\'s Laws', content: '...' }],
  },
  {
    id: 'chem8', grade: 8, title: 'Chemistry', description: 'Intro to chemical reactions.', category: 'Science', image: 'https://picsum.photos/seed/chem8/600/400',
    lessons: [{ id: 'chem8-1', title: 'The Periodic Table', content: '...' }],
  },
  {
    id: 'cs11', grade: 11, title: 'Computer Science', description: 'Intro to programming.', category: 'Computer Science', image: 'https://picsum.photos/seed/cs11/600/400',
    lessons: [{ id: 'cs11-1', title: 'Algorithms', content: '...' }],
  },
  {
    id: 'econ12', grade: 12, title: 'Economics', description: 'Macro and microeconomics.', category: 'Social Studies', image: 'https://picsum.photos/seed/econ12/600/400',
    lessons: [{ id: 'econ12-1', title: 'Supply and Demand', content: '...' }],
  },
];

export const userProgress: UserProgress = {
    enrolledCourseIds: courses.map(c => c.id),
    completedLessonIds: { 'eng6': ['eng6-1'], 'math6': ['math6-1', 'math6-2'] },
};

// --- GRADES & QUIZZES ---
export let grades: Grade[] = [
  { courseId: 'eng6', courseTitle: 'English', grade: 92, quarter: 'Quarter 1' },
  { courseId: 'math6', courseTitle: 'Mathematics', grade: 88, quarter: 'Quarter 1' },
  { courseId: 'phy8', courseTitle: 'Physics', grade: 78, quarter: 'Quarter 1' },
  { courseId: 'chem8', courseTitle: 'Chemistry', grade: 82, quarter: 'Quarter 1' },
];

export const reportCardStatus: ReportCardStatus = { 'Quarter 1': true, 'Quarter 2': false };

export const quizzes: Quiz[] = [
  { id: 'q1', title: 'Chapter 1 Review', courseTitle: 'Mathematics', dueDate: new Date('2024-09-15'), questions: 15, quarter: 'Quarter 1', type: 'Quiz' },
  { id: 'q2', title: 'Grammar Practice', courseTitle: 'English', dueDate: new Date('2024-09-20'), questions: 20, quarter: 'Quarter 1', type: 'Practice Test' },
  { id: 'q4', title: 'Verb Conjugation', courseTitle: 'Amharic', dueDate: new Date('2024-11-10'), questions: 15, quarter: 'Quarter 2', type: 'Quiz' },
];

// --- EXAMS & ANNOUNCEMENTS ---
export let exams: Exam[] = [
  { id: 'exam-q1-g6', name: 'Quarter 1 Final', grade: 'Grade 6', section: 'A', subject: ['English', 'Mathematics'], startDate: new Date('2024-10-25'), endDate: new Date('2024-10-25'), status: 'Completed' },
  { id: 'exam-q1-g8', name: 'Quarter 1 Midterm', grade: 'Grade 8', section: 'All', subject: ['Physics'], startDate: new Date('2024-10-15'), endDate: new Date('2024-10-15'), status: 'Scheduled' },
];

export let announcements: Announcement[] = [
  {
    id: 'ann-1', title: 'Parent-Teacher Conference', content: 'The quarterly parent-teacher conference will be held next Saturday.', date: new Date('2024-10-20'),
  },
  {
    id: 'ann-2', title: 'School Holiday Announcement', content: 'The school will be closed this coming Friday for a national holiday.', date: new Date('2024-10-15'),
  }
];

// --- MESSAGES ---
export let messages: Message[] = [
  { id: 'msg-1', senderid: 'user-2', recipientid: 'user-3', text: "Hi Genet, just a reminder about the upcoming physics test on Friday.", timestamp: new Date('2024-10-22T10:00:00Z') },
  { id: 'msg-2', senderid: 'user-3', recipientid: 'user-2', text: "Thanks, Dr. Abebe. I was wondering if we could go over the chapter on optics again?", timestamp: new Date('2024-10-22T10:05:00Z') },
  { id: 'msg-3', senderid: 'user-9', recipientid: 'user-1', text: "Hello Eyob, I've reviewed your latest essay. Excellent work!", timestamp: new Date('2024-10-21T14:30:00Z') },
];

// --- HELPERS ---
export const getCourseById = (id: string) => courses.find(course => course.id === id);
export const getLessonById = (course: Course, lessonId: string) => course.lessons.find(lesson => lesson.id === lessonId);
