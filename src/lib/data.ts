
import type { Course, User, UserProgress, Grade, Quiz, Exam, Announcement, ReportCardStatus, Message, Assessment, StudentAssessment, CalendarEvent } from './types';

export const schoolName = process.env.SCHOOL_NAME || "Asquala Academy";

// --- USERS ---
const admin: User = { 
  id: 'user-admin', 
  name: 'Admin User', 
  email: 'admin@asquala.edu',
  username: 'admin',
  avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Admin%20User', 
  role: 'admin',
  registrationDate: '2024-01-01T10:00:00Z',
};

const teachers: User[] = [
  { 
    id: 'user-teacher-1', 
    name: 'Eyob Tesfaye', 
    email: 'e.tesfaye@asquala.edu',
    username: 'eyob.t',
    avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Eyob%20Tesfaye', 
    role: 'teacher',
    teacherid: 'T-004',
    subjects: ['Mathematics', 'Social Studies (History & Geography)'],
    classestaught: ['Grade 7', 'Grade 8'],
    phone_number: '0912345678',
    homeroom_grade: 'Grade 8',
    homeroom_section: 'A',
    registrationDate: '2024-09-01T08:00:00Z',
    verifiedByFayda: true,
    rating: 4.8,
    hourlyRate: 250,
    bio: "Passionate mathematics tutor with 5+ years of experience helping Grade 8 students excel in national exams."
  },
  { 
    id: 'user-teacher-2', 
    name: 'Abebe Tsegaye', 
    email: 'a.tsegaye@asquala.edu',
    username: 'a.tsegaye',
    avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Abebe%20Tsegaye', 
    role: 'teacher',
    teacherid: 'T-001',
    subjects: ['Physics', 'Chemistry', 'General Science', 'Biology'],
    classestaught: ['Grade 9', 'Grade 10'],
    phone_number: '0911223344',
    homeroom_grade: 'Grade 9',
    homeroom_section: 'A',
    registrationDate: '2024-03-15T11:30:00Z',
    verifiedByFayda: true,
    rating: 4.9,
    hourlyRate: 300,
    bio: "Expert in natural sciences. I focus on making complex physics and chemistry concepts simple and fun."
  },
  { 
    id: 'user-teacher-3', 
    name: 'Solomon Girma', 
    email: 's.girma@asquala.edu', 
    username: 's.girma',
    avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Solomon%20Girma',
    role: 'teacher',
    teacherid: 'T-002',
    subjects: ['Computer Science', 'Mathematics'],
    classestaught: ['Grade 11', 'Grade 12'],
    phone_number: '0922334455',
    homeroom_grade: 'Grade 11',
    homeroom_section: 'Natural',
    registrationDate: '2024-02-20T09:00:00Z',
    verifiedByFayda: false,
    rating: 4.5,
    hourlyRate: 350,
    bio: "Teaching the future of tech. I specialize in Grade 11-12 Mathematics and Computer Science."
  }
];

const parents: User[] = [
  {
    id: 'user-parent-1',
    name: 'Mulugeta Lemma',
    email: 'mulugeta.l@gmail.com',
    username: 'm.lemma',
    role: 'parent',
    avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Mulugeta',
    childrenIds: ['user-student-g8-2'],
    phone_number: '0911556677',
    registrationDate: '2024-05-01T10:00:00Z',
  }
];

const studentUsers: User[] = [
  { id: 'user-student-g8-2', name: 'Dawit Lemma', email: 'd.lemma@asquala.edu', username: 'd.lemma', role: 'student', grade: 'Grade 8', section: 'A', averagescore: 85, homeroomTeacher: 'Eyob Tesfaye', guardian_phone_number: ['0911556677'], registrationDate: '2024-09-04T11:00:00Z', avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Dawit', studentid: 'ST-G8-002' },
];

export let users: User[] = [...teachers, ...studentUsers, ...parents, admin];

// --- COURSES ---
export const courses: Course[] = [
  { id: 'math-8', title: 'Mathematics', description: 'Rational numbers, linear equations, and geometric figures.', category: 'Mathematics', grade: 8, lessons: [], image: 'https://picsum.photos/seed/math8/600/400' },
  { id: 'phy-8', title: 'Physics', description: 'Motion, forces, and energy.', category: 'Science', grade: 8, lessons: [], image: 'https://picsum.photos/seed/phy8/600/400' },
  { id: 'chem-8', title: 'Chemistry', description: 'Matter, atoms, and reactions.', category: 'Science', grade: 8, lessons: [], image: 'https://picsum.photos/seed/chem8/600/400' },
  { id: 'eng-8', title: 'English', description: 'Grammar and communication.', category: 'Language', grade: 8, lessons: [], image: 'https://picsum.photos/seed/eng8/600/400' },
];

// --- OTHER MOCK DATA ---
export const announcements: Announcement[] = [
  { id: 'ann-1', title: 'New Tutors Available', content: 'We have added 5 new Fayda-verified tutors to the platform.', date: new Date('2024-10-20') },
];

export const messages: Message[] = [];
export const assessments: Assessment[] = [];
export const studentAssessments: StudentAssessment[] = [];
export const grades: Grade[] = [];
export const reportCardStatus: ReportCardStatus = {};
export const quizzes: Quiz[] = [];
export const events: CalendarEvent[] = [];

// --- HELPERS ---
export const getCourseById = (id: string) => courses.find(course => course.id === id);
export const getAllCourses = async () => courses;
