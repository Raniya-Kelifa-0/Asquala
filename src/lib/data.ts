

import type { Course, User, UserProgress, Grade, Quiz, Exam, Announcement, ReportCardStatus, Message, Assessment, StudentAssessment, CalendarEvent } from './types';

export const schoolName = process.env.SCHOOL_NAME || "Asquala Int. Academy";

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
  },
  {
    id: 'user-teacher-4',
    name: 'Fatuma Ahmed',
    email: 'f.ahmed@asquala.edu',
    username: 'f.ahmed',
    avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Fatuma%20Ahmed',
    role: 'teacher',
    teacherid: 'T-003',
    subjects: ['English', 'Social Studies', 'History'],
    classestaught: ['Grade 6', 'Grade 7'],
    phone_number: '0933445566',
    homeroom_grade: 'Grade 7',
    homeroom_section: 'A',
    registrationDate: '2024-04-01T14:00:00Z',
  },
  {
    id: 'user-teacher-5',
    name: 'Bereket Tadesse',
    email: 'b.tadesse@asquala.edu',
    username: 'b.tadesse',
    avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Bereket%20Tadesse',
    role: 'teacher',
    teacherid: 'T-005',
    subjects: ['Biology', 'Environmental Science'],
    classestaught: ['Grade 1', 'Grade 2', 'Grade 3'],
    phone_number: '0944556677',
    homeroom_grade: 'Grade 1',
    homeroom_section: 'A',
    registrationDate: '2024-05-10T09:30:00Z'
  },
  {
    id: 'user-teacher-6',
    name: 'Tigist Wondimu',
    email: 't.wondimu@asquala.edu',
    username: 't.wondimu',
    avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Tigist%20Wondimu',
    role: 'teacher',
    teacherid: 'T-006',
    subjects: ['Amharic', 'Performing & Visual Art'],
    classestaught: ['Grade 4', 'Grade 5'],
    phone_number: '0955667788',
    homeroom_grade: 'Grade 4',
    homeroom_section: 'A',
    registrationDate: '2024-06-20T14:00:00Z'
  }
];

const students: User[] = [
  // Grade 1
  { id: 'user-student-g1-1', name: 'Amena Ali', email: 'a.ali@asquala.edu', username: 'a.ali', role: 'student', grade: 'Grade 1', section: 'A', averagescore: 85, homeroomTeacher: 'Bereket Tadesse', guardian_phone_number: ['0911010101'], registrationDate: '2024-09-01T09:00:00Z', avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Amena', studentid: 'ST-G1-001' },
  { id: 'user-student-g1-2', name: 'Leul Kassaye', email: 'l.kassaye@asquala.edu', username: 'l.kassaye', role: 'student', grade: 'Grade 1', section: 'A', averagescore: 89, homeroomTeacher: 'Bereket Tadesse', guardian_phone_number: ['0911010102'], registrationDate: '2024-09-01T09:01:00Z', avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Leul', studentid: 'ST-G1-002' },
  { id: 'user-student-g1-3', name: 'Betelhem Girma', email: 'b.girma@asquala.edu', username: 'b.girma', role: 'student', grade: 'Grade 1', section: 'B', averagescore: 91, homeroomTeacher: 'Bereket Tadesse', guardian_phone_number: ['0911010103'], registrationDate: '2024-09-01T09:02:00Z', avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Betelhem', studentid: 'ST-G1-003' },
  // Grade 2
  { id: 'user-student-g2-1', name: 'Biniam Kassahun', email: 'b.kassahun@asquala.edu', username: 'b.kassahun', role: 'student', grade: 'Grade 2', section: 'A', averagescore: 88, homeroomTeacher: 'Bereket Tadesse', guardian_phone_number: ['0911020202'], registrationDate: '2024-09-01T09:05:00Z', avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Biniam', studentid: 'ST-G2-001' },
  { id: 'user-student-g2-2', name: 'Mahlet Tadesse', email: 'm.tadesse@asquala.edu', username: 'm.tadesse', role: 'student', grade: 'Grade 2', section: 'A', averagescore: 92, homeroomTeacher: 'Bereket Tadesse', guardian_phone_number: ['0911020203'], registrationDate: '2024-09-01T09:06:00Z', avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Mahlet', studentid: 'ST-G2-002' },
  { id: 'user-student-g2-3', name: 'Yared Lemma', email: 'y.lemma@asquala.edu', username: 'y.lemma', role: 'student', grade: 'Grade 2', section: 'B', averagescore: 84, homeroomTeacher: 'Bereket Tadesse', guardian_phone_number: ['0911020204'], registrationDate: '2024-09-01T09:07:00Z', avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Yared', studentid: 'ST-G2-003' },
  // Grade 3
  { id: 'user-student-g3-1', name: 'Eden Fikru', email: 'e.fikru@asquala.edu', username: 'e.fikru', role: 'student', grade: 'Grade 3', section: 'A', averagescore: 91, homeroomTeacher: 'Bereket Tadesse', guardian_phone_number: ['0911030303'], registrationDate: '2024-09-01T09:10:00Z', avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Eden', studentid: 'ST-G3-001' },
  { id: 'user-student-g3-2', name: 'Fraol Getnet', email: 'f.getnet@asquala.edu', username: 'f.getnet', role: 'student', grade: 'Grade 3', section: 'A', averagescore: 87, homeroomTeacher: 'Bereket Tadesse', guardian_phone_number: ['0911030304'], registrationDate: '2024-09-01T09:11:00Z', avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Fraol', studentid: 'ST-G3-002' },
  // Grade 4
  { id: 'user-student-g4-1', name: 'Filimon Gebre', email: 'f.gebre@asquala.edu', username: 'f.gebre', role: 'student', grade: 'Grade 4', section: 'A', averagescore: 82, homeroomTeacher: 'Tigist Wondimu', guardian_phone_number: ['0911040404'], registrationDate: '2024-09-01T09:15:00Z', avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Filimon', studentid: 'ST-G4-001' },
  { id: 'user-student-g4-2', name: 'Meron Belay', email: 'm.belay@asquala.edu', username: 'm.belay', role: 'student', grade: 'Grade 4', section: 'A', averagescore: 90, homeroomTeacher: 'Tigist Wondimu', guardian_phone_number: ['0911040405'], registrationDate: '2024-09-01T09:16:00Z', avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Meron', studentid: 'ST-G4-002' },
  { id: 'user-student-g4-3', name: 'Abel Moges', email: 'a.moges@asquala.edu', username: 'a.moges', role: 'student', grade: 'Grade 4', section: 'B', averagescore: 88, homeroomTeacher: 'Tigist Wondimu', guardian_phone_number: ['0911040406'], registrationDate: '2024-09-01T09:17:00Z', avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Abel', studentid: 'ST-G4-003' },
  // Grade 5
  { id: 'user-student-g5-1', name: 'Hawani Nasir', email: 'h.nasir@asquala.edu', username: 'h.nasir', role: 'student', grade: 'Grade 5', section: 'A', averagescore: 93, homeroomTeacher: 'Tigist Wondimu', guardian_phone_number: ['0911050505'], registrationDate: '2024-09-01T09:20:00Z', avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Hawani', studentid: 'ST-G5-001' },
  { id: 'user-student-g5-2', name: 'Surafel Solomon', email: 's.solomon@asquala.edu', username: 's.solomon', role: 'student', grade: 'Grade 5', section: 'A', averagescore: 86, homeroomTeacher: 'Tigist Wondimu', guardian_phone_number: ['0911050506'], registrationDate: '2024-09-01T09:21:00Z', avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Surafel', studentid: 'ST-G5-002' },
  // Grade 6
  { id: 'user-student-g6-1', name: 'Lensa Mohammed', email: 'l.mohammed@asquala.edu', username: 'l.mohammed', role: 'student', grade: 'Grade 6', section: 'A', averagescore: 88, homeroomTeacher: 'Fatuma Ahmed', guardian_phone_number: ['0911112233'], registrationDate: '2024-09-06T09:00:00Z', avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Lensa', studentid: 'ST-G6-001' },
  { id: 'user-student-g6-2', name: 'Samuel Alemu', email: 's.alemu@asquala.edu', username: 's.alemu', role: 'student', grade: 'Grade 6', section: 'A', averagescore: 92, homeroomTeacher: 'Fatuma Ahmed', guardian_phone_number: ['0912987654'], registrationDate: '2024-09-06T09:01:00Z', avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Samuel', studentid: 'ST-G6-002' },
  { id: 'user-student-g6-3', name: 'Hirut Worku', email: 'h.worku@asquala.edu', username: 'h.worku', role: 'student', grade: 'Grade 6', section: 'B', averagescore: 81, homeroomTeacher: 'Fatuma Ahmed', guardian_phone_number: ['0911060607'], registrationDate: '2024-09-06T09:02:00Z', avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Hirut', studentid: 'ST-G6-003' },
  // Grade 7
  { id: 'user-student-g7-1', name: 'Yonas Getachew', email: 'y.getachew@asquala.edu', username: 'y.getachew', role: 'student', grade: 'Grade 7', section: 'A', averagescore: 91, homeroomTeacher: 'Fatuma Ahmed', guardian_phone_number: ['0922223344'], registrationDate: '2024-09-06T09:05:00Z', avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Yonas', studentid: 'ST-G7-001' },
  { id: 'user-student-g7-2', name: 'Sara Belay', email: 's.belay@asquala.edu', username: 's.belay', role: 'student', grade: 'Grade 7', section: 'B', averagescore: 85, homeroomTeacher: 'Eyob Tesfaye', guardian_phone_number: ['0933334455'], registrationDate: '2024-09-06T09:10:00Z', avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Sara', studentid: 'ST-G7-002' },
  { id: 'user-student-g7-3', name: 'Daniel Mesfin', email: 'd.mesfin@asquala.edu', username: 'd.mesfin', role: 'student', grade: 'Grade 7', section: 'A', averagescore: 89, homeroomTeacher: 'Fatuma Ahmed', guardian_phone_number: ['0911070708'], registrationDate: '2024-09-06T09:06:00Z', avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Daniel', studentid: 'ST-G7-003' },
  // Grade 8
  { id: 'user-student-g8-1', name: 'Genet Kebede', email: 'g.kebede@asquala.edu', username: 'g.kebede', role: 'student', grade: 'Grade 8', section: 'A', averagescore: 76, homeroomTeacher: 'Eyob Tesfaye', guardian_phone_number: ['0912345679'], registrationDate: '2024-09-02T09:15:00Z', avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Genet', studentid: 'ST-G8-001' },
  { id: 'user-student-g8-2', name: 'Dawit Lemma', email: 'd.lemma@asquala.edu', username: 'd.lemma', role: 'student', grade: 'Grade 8', section: 'A', averagescore: 85, homeroomTeacher: 'Eyob Tesfaye', guardian_phone_number: ['0912345681'], registrationDate: '2024-09-04T11:00:00Z', avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Dawit', studentid: 'ST-G8-002' },
  { id: 'user-student-g8-3', name: 'Feven Teshome', email: 'f.teshome@asquala.edu', username: 'f.teshome', role: 'student', grade: 'Grade 8', section: 'B', averagescore: 94, homeroomTeacher: 'Eyob Tesfaye', guardian_phone_number: ['0911080809'], registrationDate: '2024-09-02T09:16:00Z', avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Feven', studentid: 'ST-G8-003' },
  // Grade 9
  { id: 'user-student-g9-1', name: 'Mekdes Hailu', email: 'm.hailu@asquala.edu', username: 'm.hailu', role: 'student', grade: 'Grade 9', section: 'A', averagescore: 95, homeroomTeacher: 'Abebe Tsegaye', guardian_phone_number: ['0944445566'], registrationDate: '2024-09-06T09:15:00Z', avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Mekdes', studentid: 'ST-G9-001' },
  { id: 'user-student-g9-2', name: 'Abel Cheru', email: 'a.cheru@asquala.edu', username: 'a.cheru', role: 'student', grade: 'Grade 9', section: 'A', averagescore: 78, homeroomTeacher: 'Abebe Tsegaye', guardian_phone_number: ['0911876543'], registrationDate: '2024-09-06T09:16:00Z', avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Abel', studentid: 'ST-G9-002' },
  { id: 'user-student-g9-3', name: 'Rediet Assefa', email: 'r.assefa@asquala.edu', username: 'r.assefa', role: 'student', grade: 'Grade 9', section: 'B', averagescore: 88, homeroomTeacher: 'Abebe Tsegaye', guardian_phone_number: ['0911090910'], registrationDate: '2024-09-06T09:17:00Z', avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Rediet', studentid: 'ST-G9-003' },
  // Grade 10
  { id: 'user-student-g10-1', name: 'Kalkidan Assefa', email: 'k.assefa@asquala.edu', username: 'k.assefa', role: 'student', grade: 'Grade 10', section: 'A', averagescore: 89, homeroomTeacher: 'Abebe Tsegaye', guardian_phone_number: ['0911101010'], registrationDate: '2024-09-01T10:00:00Z', avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Kalkidan', studentid: 'ST-G10-001' },
  { id: 'user-student-g10-2', name: 'Yohannes Girma', email: 'y.girma@asquala.edu', username: 'y.girma', role: 'student', grade: 'Grade 10', section: 'B', averagescore: 92, homeroomTeacher: 'Abebe Tsegaye', guardian_phone_number: ['0911101011'], registrationDate: '2024-09-01T10:01:00Z', avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Yohannes', studentid: 'ST-G10-002' },
  // Grade 11
  { id: 'user-student-g11-1', name: 'Liya Tadesse', email: 'l.tadesse@asquala.edu', username: 'l.tadesse', role: 'student', grade: 'Grade 11', section: 'Natural', averagescore: 92, homeroomTeacher: 'Solomon Girma', guardian_phone_number: ['0912345680'], registrationDate: '2024-09-03T10:00:00Z', avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Liya', studentid: 'ST-G11-001' },
  { id: 'user-student-g11-2', name: 'Nathnael Solomon', email: 'n.solomon@asquala.edu', username: 'n.solomon', role: 'student', grade: 'Grade 11', section: 'Social', averagescore: 84, homeroomTeacher: 'Solomon Girma', guardian_phone_number: ['0911111112'], registrationDate: '2024-09-03T10:05:00Z', avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Nathnael', studentid: 'ST-G11-002' },
  { id: 'user-student-g11-3', name: 'Saron Gebre', email: 's.gebre@asquala.edu', username: 's.gebre', role: 'student', grade: 'Grade 11', section: 'Natural', averagescore: 88, homeroomTeacher: 'Solomon Girma', guardian_phone_number: ['0911111113'], registrationDate: '2024-09-03T10:06:00Z', avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Saron', studentid: 'ST-G11-003' },
  // Grade 12
  { id: 'user-student-g12-1', name: 'Hanna Berhanu', email: 'h.berhanu@asquala.edu', username: 'h.berhanu', role: 'student', grade: 'Grade 12', section: 'Social', averagescore: 68, homeroomTeacher: 'Solomon Girma', guardian_phone_number: ['0912345682'], registrationDate: '2024-09-05T13:45:00Z', avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Hanna', studentid: 'ST-G12-001' },
  { id: 'user-student-g12-2', name: 'Robel Girma', email: 'r.girma@asquala.edu', username: 'r.girma', role: 'student', grade: 'Grade 12', section: 'Natural', averagescore: 96, homeroomTeacher: 'Solomon Girma', guardian_phone_number: ['0912121212'], registrationDate: '2024-09-05T13:50:00Z', avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Robel', studentid: 'ST-G12-002' },
  { id: 'user-student-g12-3', name: 'Eyerusalem Tola', email: 'e.tola@asquala.edu', username: 'e.tola', role: 'student', grade: 'Grade 12', section: 'Social', averagescore: 79, homeroomTeacher: 'Solomon Girma', guardian_phone_number: ['0912121213'], registrationDate: '2024-09-05T13:51:00Z', avatarurl: 'https://api.dicebear.com/8.x/micah/svg?seed=Eyerusalem', studentid: 'ST-G12-003' },
];


export let users: User[] = [...teachers, ...students, admin];
export let user = users.find(u => u.role === 'student')!; // Default user for some components

// --- COURSES & PROGRESS ---
export const courses: Course[] = [
    { id: 'math-1', title: 'Mathematics', description: 'Covers algebra, geometry, and calculus.', category: 'Mathematics', grade: '1', lessons: [], image: 'https://picsum.photos/seed/math-g1/600/400' },
    { id: 'math-2', title: 'Mathematics', description: 'Covers algebra, geometry, and calculus.', category: 'Mathematics', grade: '2', lessons: [], image: 'https://picsum.photos/seed/math-g2/600/400' },
    { id: 'math-3', title: 'Mathematics', description: 'Covers algebra, geometry, and calculus.', category: 'Mathematics', grade: '3', lessons: [], image: 'https://picsum.photos/seed/math-g3/600/400' },
    { id: 'math-4', title: 'Mathematics', description: 'Covers algebra, geometry, and calculus.', category: 'Mathematics', grade: '4', lessons: [], image: 'https://picsum.photos/seed/math-g4/600/400' },
    { id: 'math-5', title: 'Mathematics', description: 'Covers algebra, geometry, and calculus.', category: 'Mathematics', grade: '5', lessons: [], image: 'https://picsum.photos/seed/math-g5/600/400' },
    { id: 'math-6', title: 'Mathematics', description: 'Covers algebra, geometry, and calculus.', category: 'Mathematics', grade: '6', lessons: [], image: 'https://picsum.photos/seed/math-g6/600/400' },
    { id: 'math-7', title: 'Mathematics', description: 'Covers algebra, geometry, and calculus.', category: 'Mathematics', grade: '7', lessons: [], image: 'https://picsum.photos/seed/math-g7/600/400' },
    { id: 'math-8', title: 'Mathematics', description: 'Study of rational numbers, linear equations, and geometric figures.', category: 'Mathematics', grade: 8, lessons: [ { id: 'textbook', title: 'Main Textbook', pages: [] } ], image: 'https://picsum.photos/seed/math-g8/600/400', modelExams: [{ id: 'g8_math_model_1', title: 'Grade 8 Math Model Exam', file: 'model_maths.pdf' }] },
    { id: 'math-9', title: 'Mathematics', description: 'Advanced algebra, trigonometry, and functions.', category: 'Mathematics', grade: 9, lessons: [], image: 'https://picsum.photos/seed/math-g9/600/400' },
    { id: 'math-10', title: 'Mathematics', description: 'Advanced algebra, trigonometry, and functions.', category: 'Mathematics', grade: 10, lessons: [], image: 'https://picsum.photos/seed/math-g10/600/400' },
    { id: 'math-11-natural', title: 'Mathematics', description: 'Calculus and advanced topics for natural sciences.', category: 'Natural Science', grade: 11, lessons: [], image: 'https://picsum.photos/seed/math-g11n/600/400', stream: 'Natural' },
    { id: 'math-11-social', title: 'Mathematics', description: 'Statistics and applied math for social sciences.', category: 'Social Science', grade: 11, lessons: [], image: 'https://picsum.photos/seed/math-g11s/600/400', stream: 'Social' },
    { id: 'math-12-natural', title: 'Mathematics', description: 'Advanced calculus and linear algebra.', category: 'Natural Science', grade: 12, lessons: [], image: 'https://picsum.photos/seed/math-g12n/600/400', stream: 'Natural' },
    { id: 'math-12-social', title: 'Mathematics', description: 'Advanced statistics and probability.', category: 'Social Science', grade: 12, lessons: [], image: 'https://picsum.photos/seed/math-g12s/600/400', stream: 'Social' },

    { id: 'eng-1', title: 'English', description: 'Fundamentals of English language and grammar.', category: 'Language Arts', grade: '1', lessons: [], image: 'https://picsum.photos/seed/eng-g1/600/400' },
    { id: 'eng-2', title: 'English', description: 'Fundamentals of English language and grammar.', category: 'Language Arts', grade: '2', lessons: [], image: 'https://picsum.photos/seed/eng-g2/600/400' },
    { id: 'eng-3', title: 'English', description: 'Fundamentals of English language and grammar.', category: 'Language Arts', grade: '3', lessons: [], image: 'https://picsum.photos/seed/eng-g3/600/400' },
    { id: 'eng-4', title: 'English', description: 'Fundamentals of English language and grammar.', category: 'Language Arts', grade: '4', lessons: [], image: 'https://picsum.photos/seed/eng-g4/600/400' },
    { id: 'eng-5', title: 'English', description: 'Fundamentals of English language and grammar.', category: 'Language Arts', grade: '5', lessons: [], image: 'https://picsum.photos/seed/eng-g5/600/400' },
    { id: 'eng-6', title: 'English', description: 'Fundamentals of English language and grammar.', category: 'Language Arts', grade: '6', lessons: [], image: 'https://picsum.photos/seed/eng-g6/600/400' },
    { id: 'eng-7', title: 'English', description: 'Intermediate grammar, reading comprehension, and writing skills.', category: 'Language Arts', grade: '7', lessons: [], image: 'https://picsum.photos/seed/eng-g7/600/400' },
    { id: 'eng-8', title: 'English', description: 'Intermediate grammar, reading comprehension, and writing skills.', category: 'Language Arts', grade: 8, lessons: [], image: 'https://picsum.photos/seed/eng-g8/600/400' },
    { id: 'eng-9', title: 'English', description: 'Advanced grammar, literature analysis, and essay writing.', category: 'Language Arts', grade: 9, lessons: [], image: 'https://picsum.photos/seed/eng-g9/600/400' },
    { id: 'eng-10', title: 'English', description: 'Advanced grammar, literature analysis, and essay writing.', category: 'Language Arts', grade: 10, lessons: [], image: 'https://picsum.photos/seed/eng-g10/600/400' },
    { id: 'eng-11-common', title: 'English', description: 'Communication and literature for all streams.', category: 'Common', grade: 11, lessons: [], image: 'https://picsum.photos/seed/eng-g11/600/400', stream: 'Common' },
    { id: 'eng-12-common', title: 'English', description: 'Advanced communication and academic writing.', category: 'Common', grade: 12, lessons: [], image: 'https://picsum.photos/seed/eng-g12/600/400', stream: 'Common' },
    
    { id: 'bio-8', title: 'Biology', description: 'Introduction to life sciences, cells, and ecosystems.', category: 'Core Subject', grade: 8, lessons: [ { id: 'textbook', title: 'Main Textbook', pages: [] } ], image: 'https://picsum.photos/seed/bio-g8/600/400' },
    { id: 'phy-8', title: 'Physics', description: 'Fundamentals of motion, forces, and energy.', category: 'Core Subject', grade: 8, lessons: [], image: 'https://picsum.photos/seed/phy-g8/600/400' },
    { id: 'chem-8', title: 'Chemistry', description: 'Introduction to matter, atoms, and chemical reactions.', category: 'Core Subject', grade: 8, lessons: [], image: 'https://picsum.photos/seed/chem-g8/600/400' },
    { id: 'ss-8', title: 'Social Studies (History & Geography)', description: 'History and geography of Ethiopia and the world.', category: 'Core Subject', grade: 8, lessons: [], image: 'https://picsum.photos/seed/ss-g8/600/400' },
    { id: 'civ-8', title: 'Civics and Ethical Education', description: 'Understanding rights, responsibilities, and governance.', category: 'Core Subject', grade: 8, lessons: [], image: 'https://picsum.photos/seed/civ-g8/600/400' },
    { id: 'amh-8', title: 'Amharic', description: 'Advanced Amharic grammar, literature, and composition.', category: 'Core Subject', grade: 8, lessons: [], image: 'https://picsum.photos/seed/amh-g8/600/400' },
    { id: 'af-or-8', title: 'Afan Oromo', description: 'Study of Afan Oromo language and literature.', category: 'Core Subject', grade: 8, lessons: [], image: 'https://picsum.photos/seed/afo-g8/600/400' },
    { id: 'hpe-8', title: 'Health and Physical Education', description: 'Promoting healthy lifestyles and physical fitness.', category: 'Core Subject', grade: 8, lessons: [], image: 'https://picsum.photos/seed/hpe-g8/600/400' },
    { id: 'art-8', title: 'Performing & Visual Art', description: 'Exploring creativity through various art forms.', category: 'Core Subject', grade: 8, lessons: [], image: 'https://picsum.photos/seed/art-g8/600/400' },
    
    { id: 'phy-9', title: 'Physics', description: 'Mechanics, optics, and thermodynamics.', category: 'Science', grade: 9, lessons: [], image: 'https://picsum.photos/seed/phy-g9/600/400' },
    { id: 'chem-9', title: 'Chemistry', description: 'The periodic table, bonding, and stoichiometry.', category: 'Science', grade: 9, lessons: [], image: 'https://picsum.photos/seed/chem-g9/600/400' },
    { id: 'bio-9', title: 'Biology', description: 'Ecology, genetics, and human biology.', category: 'Science', grade: 9, lessons: [], image: 'https://picsum.photos/seed/bio-g9/600/400' },
    { id: 'gs-9', title: 'General Science', description: 'An integrated approach to scientific principles.', category: 'Science', grade: 9, lessons: [], image: 'https://picsum.photos/seed/gs-g9/600/400' },

    { id: 'phy-10', title: 'Physics', description: 'Electromagnetism, waves, and modern physics.', category: 'Science', grade: 10, lessons: [], image: 'https://picsum.photos/seed/phy-g10/600/400' },
    { id: 'chem-10', title: 'Chemistry', description: 'Chemical reactions, organic chemistry, and environmental chemistry.', category: 'Science', grade: 10, lessons: [], image: 'https://picsum.photos/seed/chem-g10/600/400' },
    { id: 'bio-10', title: 'Biology', description: 'Plant biology, animal diversity, and conservation.', category: 'Science', grade: 10, lessons: [], image: 'https://picsum.photos/seed/bio-g10/600/400' },
    { id: 'gs-10', title: 'General Science', description: 'Further exploration of integrated scientific concepts.', category: 'Science', grade: 10, lessons: [], image: 'https://picsum.photos/seed/gs-g10/600/400' },

    { id: 'phy-11-natural', title: 'Physics', description: 'Mechanics, waves, and thermodynamics.', category: 'Natural Science', grade: '11', lessons: [], image: 'https://picsum.photos/seed/phy-g11n/600/400', stream: 'Natural' },
    { id: 'chem-11-natural', title: 'Chemistry', description: 'Organic chemistry and reaction kinetics.', category: 'Natural Science', grade: '11', lessons: [], image: 'https://picsum.photos/seed/chem-g11n/600/400', stream: 'Natural' },
    { id: 'bio-11-natural', title: 'Biology', description: 'Genetics, molecular biology, and human anatomy.', category: 'Natural Science', grade: '11', lessons: [], image: 'https://picsum.photos/seed/bio-g11n/600/400', stream: 'Natural' },
    { id: 'geo-11-social', title: 'Geography', description: 'Human geography and environmental issues.', category: 'Social Science', grade: '11', lessons: [], image: 'https://picsum.photos/seed/geo-g11s/600/400', stream: 'Social' },
    { id: 'hist-11-social', title: 'History', description: 'World history from the Renaissance to modern times.', category: 'Social Science', grade: '11', lessons: [], image: 'https://picsum.photos/seed/hist-g11s/600/400', stream: 'Social' },
    { id: 'econ-11-social', title: 'Economics', description: 'Microeconomics and macroeconomics principles.', category: 'Social Science', grade: '11', lessons: [], image: 'https://picsum.photos/seed/econ-g11s/600/400', stream: 'Social' },
    { id: 'civ-11-common', title: 'Civics', description: 'Study of citizenship and governance.', category: 'Common', grade: '11', lessons: [], image: 'https://picsum.photos/seed/civ-g11/600/400', stream: 'Common' },
];

export const userProgress: UserProgress = {
    enrolledCourseIds: courses.map(c => c.id),
    completedLessonIds: { 'eng6': ['eng6-1'], 'math6': ['math6-1', 'math6-2'] },
};

// --- GRADES & QUIZZES ---
export let grades: Grade[] = [
  // Quarter 1 for Dawit Lemma
  { userid: 'user-student-g8-2', courseid: 'math-8', courseTitle: 'Mathematics', grade: 88, quarter: 'Quarter 1', percentage: '88%' },
  { userid: 'user-student-g8-2', courseid: 'ss-8', courseTitle: 'Social Studies', grade: 92, quarter: 'Quarter 1', percentage: '92%' },
  { userid: 'user-student-g8-2', courseid: 'bio-8', courseTitle: 'Biology', grade: 85, quarter: 'Quarter 1', percentage: '85%' },
  { userid: 'user-student-g8-2', courseid: 'phy-8', courseTitle: 'Physics', grade: 78, quarter: 'Quarter 1', percentage: '78%' },
  { userid: 'user-student-g8-2', courseid: 'chem-8', courseTitle: 'Chemistry', grade: 82, quarter: 'Quarter 1', percentage: '82%' },
  { userid: 'user-student-g8-2', courseid: 'eng-8', courseTitle: 'English', grade: 90, quarter: 'Quarter 1', percentage: '90%' },
  { userid: 'user-student-g8-2', courseid: 'civ-8', courseTitle: 'Civics', grade: 95, quarter: 'Quarter 1', percentage: '95%' },
  { userid: 'user-student-g8-2', courseid: 'amh-8', courseTitle: 'Amharic', grade: 88, quarter: 'Quarter 1', percentage: '88%' },
  
  // Quarter 2 for Dawit Lemma
  { userid: 'user-student-g8-2', courseid: 'math-8', courseTitle: 'Mathematics', grade: 90, quarter: 'Quarter 2', percentage: '90%' },
  { userid: 'user-student-g8-2', courseid: 'ss-8', courseTitle: 'Social Studies', grade: 89, quarter: 'Quarter 2', percentage: '89%' },
  { userid: 'user-student-g8-2', courseid: 'bio-8', courseTitle: 'Biology', grade: 87, quarter: 'Quarter 2', percentage: '87%' },
  { userid: 'user-student-g8-2', courseid: 'phy-8', courseTitle: 'Physics', grade: 81, quarter: 'Quarter 2', percentage: '81%' },
  { userid: 'user-student-g8-2', courseid: 'chem-8', courseTitle: 'Chemistry', grade: 84, quarter: 'Quarter 2', percentage: '84%' },
  { userid: 'user-student-g8-2', courseid: 'eng-8', courseTitle: 'English', grade: 91, quarter: 'Quarter 2', percentage: '91%' },
  { userid: 'user-student-g8-2', courseid: 'civ-8', courseTitle: 'Civics', grade: 94, quarter: 'Quarter 2', percentage: '94%' },
  { userid: 'user-student-g8-2', courseid: 'amh-8', courseTitle: 'Amharic', grade: 89, quarter: 'Quarter 2', percentage: '89%' },
];

export let assessments: Assessment[] = [
    { assessment_id: 'asm-math-q1-1', courseid: 'math-8', assessment_name: 'Quiz 1', max_score: 20, quarter: 'Quarter 1' },
    { assessment_id: 'asm-math-q1-2', courseid: 'math-8', assessment_name: 'Midterm Exam', max_score: 50, quarter: 'Quarter 1' },
    { assessment_id: 'asm-math-q1-3', courseid: 'math-8', assessment_name: 'Project', max_score: 30, quarter: 'Quarter 1' },
    { assessment_id: 'asm-ss-q1-1', courseid: 'ss-8', assessment_name: 'Map Quiz', max_score: 25, quarter: 'Quarter 1' },
    { assessment_id: 'asm-ss-q1-2', courseid: 'ss-8', assessment_name: 'Midterm', max_score: 75, quarter: 'Quarter 1' },
    { assessment_id: 'asm-phy-q1-1', courseid: 'phy-8', assessment_name: 'Quiz 1', max_score: 20, quarter: 'Quarter 1' },
    // Grade 10 Assessments
    { assessment_id: 'asm-chem-g10-q1-1', courseid: 'chem-10', assessment_name: 'Quiz 1', max_score: 20, quarter: 'Quarter 1' },
    { assessment_id: 'asm-chem-g10-q1-2', courseid: 'chem-10', assessment_name: 'Midterm', max_score: 80, quarter: 'Quarter 1' },
    { assessment_id: 'asm-bio-g10-q1-1', courseid: 'bio-10', assessment_name: 'Lab Report', max_score: 40, quarter: 'Quarter 1' },
    { assessment_id: 'asm-bio-g10-q1-2', courseid: 'bio-10', assessment_name: 'Final Exam', max_score: 60, quarter: 'Quarter 1' },
];

export let studentAssessments: StudentAssessment[] = [
    // Scores for Dawit Lemma (user-student-g8-2)
    { student_assessment_id: 'sa-1', userid: 'user-student-g8-2', assessment_id: 'asm-math-q1-1', student_score: 18 },
    { student_assessment_id: 'sa-2', userid: 'user-student-g8-2', assessment_id: 'asm-math-q1-2', student_score: 42 },
    { student_assessment_id: 'sa-3', userid: 'user-student-g8-2', assessment_id: 'asm-math-q1-3', student_score: 28 },
    { student_assessment_id: 'sa-4', userid: 'user-student-g8-2', assessment_id: 'asm-ss-q1-1', student_score: 23 },
    { student_assessment_id: 'sa-5', userid: 'user-student-g8-2', assessment_id: 'asm-ss-q1-2', student_score: 69 },
    
    // Scores for Genet Kebede (user-student-g8-1)
    { student_assessment_id: 'sa-6', userid: 'user-student-g8-1', assessment_id: 'asm-math-q1-1', student_score: 15 },
    { student_assessment_id: 'sa-7', userid: 'user-student-g8-1', assessment_id: 'asm-math-q1-2', student_score: 35 },
    { student_assessment_id: 'sa-8', userid: 'user-student-g8-1', assessment_id: 'asm-ss-q1-1', student_score: 20 },
    { student_assessment_id: 'sa-9', userid: 'user-student-g8-1', assessment_id: 'asm-ss-q1-2', student_score: 60 },

    // Scores for Feven Teshome (user-student-g8-3)
    { student_assessment_id: 'sa-10', userid: 'user-student-g8-3', assessment_id: 'asm-math-q1-1', student_score: 20 },
    { student_assessment_id: 'sa-11', userid: 'user-student-g8-3', assessment_id: 'asm-math-q1-2', student_score: 48 },
    { student_assessment_id: 'sa-12', userid: 'user-student-g8-3', assessment_id: 'asm-math-q1-3', student_score: 30 },
    { student_assessment_id: 'sa-13', userid: 'user-student-g8-3', assessment_id: 'asm-ss-q1-1', student_score: 25 },
    { student_assessment_id: 'sa-14', userid: 'user-student-g8-3', assessment_id: 'asm-ss-q1-2', student_score: 72 },

    // Scores for Mekdes Hailu (user-student-g9-1)
    { student_assessment_id: 'sa-15', userid: 'user-student-g9-1', assessment_id: 'asm-phy-q1-1', student_score: 19 },

    // Scores for Kalkidan Assefa (user-student-g10-1)
    { student_assessment_id: 'sa-16', userid: 'user-student-g10-1', assessment_id: 'asm-chem-g10-q1-1', student_score: 18 },
    { student_assessment_id: 'sa-17', userid: 'user-student-g10-1', assessment_id: 'asm-chem-g10-q1-2', student_score: 70 },
    { student_assessment_id: 'sa-18', userid: 'user-student-g10-1', assessment_id: 'asm-bio-g10-q1-1', student_score: 35 },
    { student_assessment_id: 'sa-19', userid: 'user-student-g10-1', assessment_id: 'asm-bio-g10-q1-2', student_score: 50 },

    // Scores for Yohannes Girma (user-student-g10-2)
    { student_assessment_id: 'sa-20', userid: 'user-student-g10-2', assessment_id: 'asm-chem-g10-q1-1', student_score: 20 },
    { student_assessment_id: 'sa-21', userid: 'user-student-g10-2', assessment_id: 'asm-chem-g10-q1-2', student_score: 75 },
    { student_assessment_id: 'sa-22', userid: 'user-student-g10-2', assessment_id: 'asm-bio-g10-q1-1', student_score: 38 },
    { student_assessment_id: 'sa-23', userid: 'user-student-g10-2', assessment_id: 'asm-bio-g10-q1-2', student_score: 55 },
];

export const reportCardStatus: ReportCardStatus = { 
  'Quarter 1': true, 
  'Quarter 2': true,
  'Quarter 3': false,
  'Quarter 4': false
};

export const quizzes: Quiz[] = [
  { 
    id: 'q1', 
    title: 'Mathematics Midterm', 
    courseTitle: 'Mathematics', 
    dueDate: new Date('2024-11-25'), 
    questions: [
        { id: 'q1-1', questionText: "What is 2 + 2?", options: ["3", "4", "5", "6"], correctAnswer: "4" },
        { id: 'q1-2', questionText: "What is the capital of Ethiopia?", options: ["Addis Ababa", "Nairobi", "Cairo", "Lagos"], correctAnswer: "Addis Ababa" },
        { id: 'q1-3', questionText: "Solve for x: 3x = 9", options: ["1", "2", "3", "4"], correctAnswer: "3" },
    ],
    quarter: 'Quarter 1', 
    type: 'Quiz' 
  },
  { 
    id: 'q2', 
    title: 'Grammar Practice', 
    courseTitle: 'English', 
    dueDate: new Date('2024-12-10'), 
    questions: [
        { id: 'q2-1', questionText: "Choose the correct verb form: 'The dogs ___ loudly.'", options: ["barks", "bark"], correctAnswer: "bark" },
        { id: 'q2-2', questionText: "Which sentence is grammatically correct?", options: ["She go to school.", "She goes to school."], correctAnswer: "She goes to school." },
        { id: 'q2-3', questionText: "Identify the noun in the sentence: 'The sun shines brightly.'", options: ["sun", "shines", "brightly"], correctAnswer: "sun" },
        { id: 'q2-4', questionText: "What is the plural of 'child'?", options: ["childs", "children", "childes"], correctAnswer: "children" },
        { id: 'q2-5', questionText: "Select the correct pronoun: 'Give the book to ___.'", options: ["I", "me"], correctAnswer: "me" }
    ],
    quarter: 'Quarter 1', 
    type: 'Practice Test' 
  },
];

// --- CALENDAR & EVENTS ---
export let events: CalendarEvent[] = [
    { id: 'event-1', title: 'Quarter 1 Final Exams', start_date: '2025-11-17', end_date: '2025-11-21', type: 'exam', is_all_day: true, audience: 'all', description: 'Final examinations for the first quarter.', academic_year: '2025-2026'},
    { id: 'event-2', title: 'School-wide Science Fair', start_date: '2025-12-05', end_date: null, type: 'school_event', is_all_day: true, audience: 'all', description: 'Annual science fair showcase.', academic_year: '2025-2026'},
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
  // Conversation 1: Student asking about a grade
  { id: 'msg-1', senderid: 'user-student-g8-1', recipientid: 'user-teacher-1', text: "Hello Mr. Eyob, I was checking my grades for Social Studies and was wondering if we could talk about the last test? I thought I did better.", timestamp: new Date('2024-10-22T10:00:00Z') },
  { id: 'msg-2', senderid: 'user-teacher-1', recipientid: 'user-student-g8-1', text: "Hi Genet. Of course. I'm happy to discuss it with you. Can you come by my office after school tomorrow?", timestamp: new Date('2024-10-22T10:05:00Z') },
  { id: 'msg-3', senderid: 'user-student-g8-1', recipientid: 'user-teacher-1', text: "Yes, that works for me. Thank you!", timestamp: new Date('2024-10-22T10:10:00Z') },

  // Conversation 2: Student asking for clarification on homework
  { id: 'msg-4', senderid: 'user-student-g7-1', recipientid: 'user-teacher-4', text: "Hello Ms. Fatuma, for the history homework, when you say 'analyze the causes,' do you want a list or a full paragraph for each cause?", timestamp: new Date('2024-10-21T15:00:00Z') },
  { id: 'msg-5', senderid: 'user-teacher-4', recipientid: 'user-student-g7-1', text: "Hi Yonas. A few sentences for each cause explaining its importance would be perfect. No need for a full essay.", timestamp: new Date('2024-10-21T15:02:00Z') },
  { id: 'msg-6', senderid: 'user-student-g7-1', recipientid: 'user-teacher-4', text: "Okay, that makes sense. Thank you for clarifying!", timestamp: new Date('2024-10-21T15:05:00Z') },
  
  // Conversation 3: Student asking about an upcoming exam
  { id: 'msg-7', senderid: 'user-student-g9-1', recipientid: 'user-teacher-2', text: "Hi Mr. Abebe, for the chemistry exam next week, will the questions be more from the textbook chapters or from the lab experiments we did?", timestamp: new Date('2024-10-20T11:00:00Z') },
  { id: 'msg-8', senderid: 'user-teacher-2', recipientid: 'user-student-g9-1', text: "Hello Mekdes. It will be a mix of both, but I'd recommend focusing on understanding the concepts from the labs, as the textbook chapters support that. About 60% will be based on lab principles.", timestamp: new Date('2024-10-20T11:15:00Z') },
  { id: 'msg-9', senderid: 'user-student-g9-1', recipientid: 'user-teacher-2', text: "Great, thank you! That helps me focus my studying.", timestamp: new Date('2024-10-20T11:17:00Z') },

  // Conversation 4: Teacher to Teacher (This won't show in student or teacher views as currently configured)
  { id: 'msg-10', senderid: 'user-teacher-4', recipientid: 'user-teacher-1', text: "Hello Eyob, can we sync up on the Grade 7 curriculum planning tomorrow?", timestamp: new Date('2024-10-21T14:30:00Z') },
  { id: 'msg-11', senderid: 'user-teacher-1', recipientid: 'user-teacher-4', text: "Hi Fatuma, absolutely. Does 1:00 PM work for you?", timestamp: new Date('2024-10-21T14:35:00Z') },

  // New Conversation 5: Student Dawit Lemma with Teacher Solomon Girma
  { id: 'msg-12', senderid: 'user-student-g8-2', recipientid: 'user-teacher-3', text: 'Mr. Solomon, I am having trouble with the Recursion concept in Computer Science. Could you share some extra resources?', timestamp: new Date('2024-10-23T09:00:00Z') },
  { id: 'msg-13', senderid: 'user-teacher-3', recipientid: 'user-student-g8-2', text: 'Hi Dawit, certainly. It\'s a tricky concept at first. I\'ll send you a link to a great video tutorial and some practice problems. Let me know if you have specific questions after reviewing them.', timestamp: new Date('2024-10-23T09:05:00Z') },
  { id: 'msg-14', senderid: 'user-student-g8-2', recipientid: 'user-teacher-3', text: 'Thank you so much! I will look at them tonight.', timestamp: new Date('2024-10-23T09:10:00Z') },

  // New Conversation 6: Student Sara Belay with Teacher Abebe Tsegaye
  { id: 'msg-15', senderid: 'user-student-g7-2', recipientid: 'user-teacher-2', text: 'Hello Mr. Abebe, I missed the class on Friday. Was there any homework assigned for Physics?', timestamp: new Date('2024-10-24T16:00:00Z') },
  { id: 'msg-16', senderid: 'user-teacher-2', recipientid: 'user-student-g7-2', text: 'Hi Sara, yes, I assigned questions 1 through 5 from the end of Chapter 3. Please try to submit them by Wednesday.', timestamp: new Date('2024-10-24T16:05:00Z') },
];


// --- HELPERS ---
export const getCourseById = (id: string) => courses.find(course => course.id === id);
export const getLessonById = (course: Course, lessonId: string) => course.lessons.find(lesson => lesson.id === lessonId);
export const getAllCourses = async () => {
    return courses;
};

    











    



    

    