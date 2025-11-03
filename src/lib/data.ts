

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
    {
        "id": "c1cfc4ca-a8b8-47d6-9710-2cf1daa94332",
        "title": "Afan Oromo",
        "description": "Ethiopian Curriculum subject for Grade 5",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Afan-Oromo-5/600/400",
        "grade": 5,
        "lessons": []
    },
    {
        "id": "cd5afae5-73d9-4294-b2c7-19f6d550e988",
        "title": "Afan Oromo",
        "description": "Ethiopian Curriculum subject for Grade 1",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Afan-Oromo-1/600/400",
        "grade": 1,
        "lessons": []
    },
    {
        "id": "fed7971e-3294-4d8d-81f5-09a30e655197",
        "title": "Afan Oromo",
        "description": "Ethiopian Curriculum elective subject for Grade 12",
        "category": "Elective",
        "image": "https://picsum.photos/seed/Afan-Oromo-12/600/400",
        "grade": 12,
        "lessons": []
    },
    {
        "id": "6b0d7032-3b62-4bfe-be27-2f2b95cd03a1",
        "title": "Afan Oromo",
        "description": "Ethiopian Curriculum subject for Grade 2",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Afan-Oromo-2/600/400",
        "grade": 2,
        "lessons": []
    },
    {
        "id": "5988eedc-7308-4dc2-a56a-90d727ea7e3c",
        "title": "Afan Oromo",
        "description": "Ethiopian Curriculum elective subject for Grade 11",
        "category": "Elective",
        "image": "https://picsum.photos/seed/Afan-Oromo-11/600/400",
        "grade": 11,
        "lessons": []
    },
    {
        "id": "331a74af-9f1b-4a40-a0db-b55334f77973",
        "title": "Afan Oromo",
        "description": "Ethiopian Curriculum subject for Grade 3",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Afan-Oromo-3/600/400",
        "grade": 3,
        "lessons": []
    },
    {
        "id": "8ba5c82d-e2fb-412d-a317-e6b32ae281d5",
        "title": "Afan Oromo",
        "description": "Ethiopian Curriculum subject for Grade 10",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Afan-Oromo-10/600/400",
        "grade": 10,
        "lessons": []
    },
    {
        "id": "50228a4f-5ee7-4c9e-afc2-f6096b6b974f",
        "title": "Afan Oromo",
        "description": "Ethiopian Curriculum subject for Grade 4",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Afan-Oromo-4/600/400",
        "grade": 4,
        "lessons": []
    },
    {
        "id": "0ed22936-4b4b-40f0-a1ff-6528570a6720",
        "title": "Afan Oromo",
        "description": "Ethiopian Curriculum subject for Grade 9",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Afan-Oromo-9/600/400",
        "grade": 9,
        "lessons": []
    },
    {
        "id": "4fe6398d-ece9-4a57-b442-bf3f7b82053c",
        "title": "Afan Oromo",
        "description": "Ethiopian Curriculum subject for Grade 8",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Afan-Oromo-8/600/400",
        "grade": 8,
        "lessons": []
    },
    {
        "id": "f4e0a94a-a739-49bd-98db-7b64213e80f8",
        "title": "Afan Oromo",
        "description": "Ethiopian Curriculum subject for Grade 7",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Afan-Oromo-7/600/400",
        "grade": 7,
        "lessons": []
    },
    {
        "id": "63d2164b-c6f4-4907-a5ae-220a50ba99a6",
        "title": "Afan Oromo",
        "description": "Ethiopian Curriculum subject for Grade 6",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Afan-Oromo-6/600/400",
        "grade": 6,
        "lessons": []
    },
    {
        "id": "32fc6000-7fe8-4fc7-a64d-c229c4626b19",
        "title": "Amharic",
        "description": "Ethiopian Curriculum subject for Grade 4",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Amharic-4/600/400",
        "grade": 4,
        "lessons": []
    },
    {
        "id": "43ef77d9-8638-4e39-bd28-04b1d9e6dd7b",
        "title": "Amharic",
        "description": "Ethiopian Curriculum subject for Grade 6",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Amharic-6/600/400",
        "grade": 6,
        "lessons": []
    },
    {
        "id": "8d77668c-f929-4d3f-a7fe-12f938d04ae8",
        "title": "Amharic",
        "description": "Ethiopian Curriculum subject for Grade 2",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Amharic-2/600/400",
        "grade": 2,
        "lessons": []
    },
    {
        "id": "58cde9d0-74a8-40b1-a664-166c0401a7c0",
        "title": "Amharic",
        "description": "Ethiopian Curriculum subject for Grade 7",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Amharic-7/600/400",
        "grade": 7,
        "lessons": []
    },
    {
        "id": "bcdd2411-9ba9-4c75-81dd-98350c0ba0d7",
        "title": "Amharic",
        "description": "Ethiopian Curriculum subject for Grade 3",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Amharic-3/600/400",
        "grade": 3,
        "lessons": []
    },
    {
        "id": "259bbd0d-18f2-4773-ba7b-e93a408183cb",
        "title": "Amharic",
        "description": "Ethiopian Curriculum subject for Grade 1",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Amharic-1/600/400",
        "grade": 1,
        "lessons": []
    },
    {
        "id": "1ec90b0f-482c-40d3-b8ef-08b0aa083805",
        "title": "Amharic",
        "description": "Ethiopian Curriculum elective subject for Grade 12",
        "category": "Elective",
        "image": "https://picsum.photos/seed/Amharic-12/600/400",
        "grade": 12,
        "lessons": []
    },
    {
        "id": "bd9b0330-f918-40a9-8bc4-c803280ab59a",
        "title": "Amharic",
        "description": "Ethiopian Curriculum elective subject for Grade 11",
        "category": "Elective",
        "image": "https://picsum.photos/seed/Amharic-11/600/400",
        "grade": 11,
        "lessons": []
    },
    {
        "id": "5b1def54-a5fc-4e20-95db-a45b78345599",
        "title": "Amharic",
        "description": "Ethiopian Curriculum subject for Grade 8",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Amharic-8/600/400",
        "grade": 8,
        "lessons": []
    },
    {
        "id": "ce93066c-2deb-4caa-ac9a-70ea7607e3bf",
        "title": "Amharic",
        "description": "Ethiopian Curriculum subject for Grade 10",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Amharic-10/600/400",
        "grade": 10,
        "lessons": []
    },
    {
        "id": "3cfe7c1e-b8e7-4ef0-9b36-4735debd6863",
        "title": "Amharic",
        "description": "Ethiopian Curriculum subject for Grade 5",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Amharic-5/600/400",
        "grade": 5,
        "lessons": []
    },
    {
        "id": "5cd016a9-8bef-40f5-b5f7-621110198fd5",
        "title": "Amharic",
        "description": "Ethiopian Curriculum subject for Grade 9",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Amharic-9/600/400",
        "grade": 9,
        "lessons": []
    },
    {
        "id": "d29c257a-a32b-4633-bca1-4d0257f9c4ef",
        "title": "Biology",
        "description": "Ethiopian Curriculum natural science subject for Grade 11",
        "category": "Natural Science",
        "image": "https://picsum.photos/seed/Biology-11/600/400",
        "grade": 11,
        "lessons": []
    },
    {
        "id": "c77816a1-f017-4890-9c36-1b1d36394bab",
        "title": "Biology",
        "description": "Ethiopian Curriculum subject for Grade 10",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Biology-10/600/400",
        "grade": 10,
        "lessons": []
    },
    {
        "id": "2d0c77bb-b729-45c9-8c37-aa6fd69c2618",
        "title": "Biology",
        "description": "Ethiopian Curriculum subject for Grade 7",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Biology-7/600/400",
        "grade": 7,
        "lessons": []
    },
    {
        "id": "15341ce6-4463-4cda-84e7-213e8dfb237f",
        "title": "Biology",
        "description": "Ethiopian Curriculum subject for Grade 9",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Biology-9/600/400",
        "grade": 9,
        "lessons": []
    },
    {
        "id": "47aac921-cd3c-4ae4-a0ce-339dc8d7f2f4",
        "title": "Biology",
        "description": "Ethiopian Curriculum subject for Grade 8",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Biology-8/600/400",
        "grade": 8,
        "lessons": [
             { "id": "textbook", "title": "Main Textbook", "pages": ["# The Importance of Food Production\n\n## Where Does Our Food Come From?\n\nFood production is basically everything involved in getting the food we eat from where it's grown or raised to our plates. It starts with **living things**, like plants and animals, because that's where all our food comes from.\n\nThink about it: farmers grow crops like corn, wheat, fruits, and vegetables (these are plants!). They also raise animals like cows for milk and meat, chickens for eggs and meat, and so on.\n\nThese processes of growing plants and raising animals are the first big steps in food production.\n\n## From Farm to Table\n\nBut it doesn't stop there! After food is harvested or animals are ready, it often goes through **processing** (like turning wheat into flour or milk into cheese), then it needs to be **transported** to stores, and finally, **stored** properly so it doesn't spoil.\n\n## The Role of Biology\n\nThis is where **biology** comes in! Biology is the study of living things, and it helps us understand:\n\n*   **How to grow more food:** Biologists help farmers understand how to make plants grow bigger and healthier, and how to keep animals healthy and productive.\n*   **What's in our food:** They study the nutrients in food to make sure we're getting what we need.\n*   **Keeping food fresh and safe:** Biologists figure out the best ways to process, transport, and store food so it stays good to eat and doesn't get contaminated with harmful bacteria.\n\nSo, in short, food production is the whole journey of food from the farm to our table, and biology plays a super important role in making sure we have enough healthy, safe food to eat!"] }
        ]
    },
    {
        "id": "bd17ff2c-13d6-4bea-b0af-e4cb63c66b86",
        "title": "Biology",
        "description": "Ethiopian Curriculum natural science subject for Grade 12",
        "category": "Natural Science",
        "image": "https://picsum.photos/seed/Biology-12/600/400",
        "grade": 12,
        "lessons": []
    },
    {
        "id": "149e284d-90b0-45eb-adbb-6bacb14cbc83",
        "title": "Chemistry",
        "description": "Ethiopian Curriculum subject for Grade 8",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Chemistry-8/600/400",
        "grade": 8,
        "lessons": []
    },
    {
        "id": "f03eb236-be93-4c07-b8b7-75fafe26e9c9",
        "title": "Chemistry",
        "description": "Ethiopian Curriculum natural science subject for Grade 11",
        "category": "Natural Science",
        "image": "https://picsum.photos/seed/Chemistry-11/600/400",
        "grade": 11,
        "lessons": []
    },
    {
        "id": "1c061b79-d382-41f3-b66c-c764bc3dada3",
        "title": "Chemistry",
        "description": "Ethiopian Curriculum natural science subject for Grade 12",
        "category": "Natural Science",
        "image": "https://picsum.photos/seed/Chemistry-12/600/400",
        "grade": 12,
        "lessons": []
    },
    {
        "id": "eb764782-278e-4c61-acbb-73a7035990a6",
        "title": "Chemistry",
        "description": "Ethiopian Curriculum subject for Grade 10",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Chemistry-10/600/400",
        "grade": 10,
        "lessons": []
    },
    {
        "id": "7515227d-eae2-47f7-9e8b-7ea3bde899ee",
        "title": "Chemistry",
        "description": "Ethiopian Curriculum subject for Grade 7",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Chemistry-7/600/400",
        "grade": 7,
        "lessons": []
    },
    {
        "id": "5d885e6b-9833-488a-8e4e-9f76f550bb24",
        "title": "Chemistry",
        "description": "Ethiopian Curriculum subject for Grade 9",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Chemistry-9/600/400",
        "grade": 9,
        "lessons": []
    },
    {
        "id": "9ae0bfd0-b1a9-4e3f-8f33-96e84eb55e7f",
        "title": "Civics and Ethical Education",
        "description": "Ethiopian Curriculum subject for Grade 5",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Civics-5/600/400",
        "grade": 5,
        "lessons": []
    },
    {
        "id": "4cd54fbc-1ce1-40d2-a6f9-c3ffe6938a8e",
        "title": "Civics and Ethical Education",
        "description": "Ethiopian Curriculum common subject for Grade 11",
        "category": "Common",
        "image": "https://picsum.photos/seed/Civics-11/600/400",
        "grade": 11,
        "lessons": []
    },
    {
        "id": "193f6eb1-722f-4f62-aec5-74d3633be510",
        "title": "Civics and Ethical Education",
        "description": "Ethiopian Curriculum common subject for Grade 12",
        "category": "Common",
        "image": "https://picsum.photos/seed/Civics-12/600/400",
        "grade": 12,
        "lessons": []
    },
    {
        "id": "bbb38435-7f61-49e8-8309-cb3e2e933ef4",
        "title": "Civics and Ethical Education",
        "description": "Ethiopian Curriculum subject for Grade 8",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Civics-8/600/400",
        "grade": 8,
        "lessons": []
    },
    {
        "id": "28662b28-d09c-4143-99fa-1e5f53330449",
        "title": "Civics and Ethical Education",
        "description": "Ethiopian Curriculum subject for Grade 9",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Civics-9/600/400",
        "grade": 9,
        "lessons": []
    },
    {
        "id": "4abd9d10-1ef8-4d90-aab2-85a4ca2a19ec",
        "title": "Civics and Ethical Education",
        "description": "Ethiopian Curriculum subject for Grade 6",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Civics-6/600/400",
        "grade": 6,
        "lessons": []
    },
    {
        "id": "4991c4f7-6817-4bc5-8c70-3aff0be159d7",
        "title": "Civics and Ethical Education",
        "description": "Ethiopian Curriculum subject for Grade 10",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Civics-10/600/400",
        "grade": 10,
        "lessons": []
    },
    {
        "id": "1ba22aed-bbec-4d6a-817e-fa7ea8e8b9d6",
        "title": "Civics and Ethical Education",
        "description": "Ethiopian Curriculum subject for Grade 7",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Civics-7/600/400",
        "grade": 7,
        "lessons": []
    },
    {
        "id": "e88c7bea-1c7e-4a19-ac41-50f05edb6e70",
        "title": "Economics",
        "description": "Ethiopian Curriculum social science subject for Grade 11",
        "category": "Social Science",
        "image": "https://picsum.photos/seed/Economics-11/600/400",
        "grade": 11,
        "lessons": []
    },
    {
        "id": "3df65ffe-5387-4df5-bf8d-614a7b6cbcb0",
        "title": "Economics",
        "description": "Ethiopian Curriculum social science subject for Grade 12",
        "category": "Social Science",
        "image": "https://picsum.photos/seed/Economics-12/600/400",
        "grade": 12,
        "lessons": []
    },
    {
        "id": "e227b294-d9b2-4709-aabb-1aa3de74c708",
        "title": "English",
        "description": "Ethiopian Curriculum subject for Grade 8",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/English-8/600/400",
        "grade": 8,
        "lessons": []
    },
    {
        "id": "31445ba0-9fcf-4cd7-96bd-af497af4c446",
        "title": "English",
        "description": "Ethiopian Curriculum subject for Grade 3",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/English-3/600/400",
        "grade": 3,
        "lessons": []
    },
    {
        "id": "462c20b2-ec36-449e-b0c4-e7d47ced45d2",
        "title": "English",
        "description": "Ethiopian Curriculum subject for Grade 10",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/English-10/600/400",
        "grade": 10,
        "lessons": []
    },
    {
        "id": "4d8df2b3-af76-429c-a78f-2f4313d19e1a",
        "title": "English",
        "description": "Ethiopian Curriculum subject for Grade 1",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/English-1/600/400",
        "grade": 1,
        "lessons": []
    },
    {
        "id": "194aac8a-8f32-4706-a3a3-352115dd1fcb",
        "title": "English",
        "description": "Ethiopian Curriculum subject for Grade 2",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/English-2/600/400",
        "grade": 2,
        "lessons": []
    },
    {
        "id": "06821dba-9c33-4796-aec8-34b9a931e4e0",
        "title": "English",
        "description": "Ethiopian Curriculum common subject for Grade 12",
        "category": "Common",
        "image": "https://picsum.photos/seed/English-12/600/400",
        "grade": 12,
        "lessons": []
    },
    {
        "id": "57d942aa-36eb-4d51-93f2-6335a803155b",
        "title": "English",
        "description": "Ethiopian Curriculum subject for Grade 5",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/English-5/600/400",
        "grade": 5,
        "lessons": []
    },
    {
        "id": "13f31c58-5fb1-4689-b3e4-899a41021ef4",
        "title": "English",
        "description": "Ethiopian Curriculum common subject for Grade 11",
        "category": "Common",
        "image": "https://picsum.photos/seed/English-11/600/400",
        "grade": 11,
        "lessons": []
    },
    {
        "id": "3d42de27-8d69-49b5-b2f1-82a9dcb5c395",
        "title": "English",
        "description": "Ethiopian Curriculum subject for Grade 4",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/English-4/600/400",
        "grade": 4,
        "lessons": []
    },
    {
        "id": "0e28846d-5149-4095-b0fd-01a59d9cc254",
        "title": "English",
        "description": "Ethiopian Curriculum subject for Grade 6",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/English-6/600/400",
        "grade": 6,
        "lessons": []
    },
    {
        "id": "a2cd1796-7f98-49f6-aa9f-968ff6bf5111",
        "title": "English",
        "description": "Ethiopian Curriculum subject for Grade 7",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/English-7/600/400",
        "grade": 7,
        "lessons": []
    },
    {
        "id": "edfab616-119c-49f0-bd8d-6443daec437b",
        "title": "English",
        "description": "Ethiopian Curriculum subject for Grade 9",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/English-9/600/400",
        "grade": 9,
        "lessons": []
    },
    {
        "id": "4d558c01-aca0-4b75-86c1-31b1c20135c5",
        "title": "Environmental Science",
        "description": "Ethiopian Curriculum subject for Grade 3",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Environmental-Science-3/600/400",
        "grade": 3,
        "lessons": []
    },
    {
        "id": "2dcc061c-5828-4eb5-a42e-8531bbd727df",
        "title": "Environmental Science",
        "description": "Ethiopian Curriculum subject for Grade 2",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Environmental-Science-2/600/400",
        "grade": 2,
        "lessons": []
    },
    {
        "id": "f0bb6a19-5287-44f9-a97f-8af9337297e0",
        "title": "Environmental Science",
        "description": "Ethiopian Curriculum subject for Grade 1",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Environmental-Science-1/600/400",
        "grade": 1,
        "lessons": []
    },
    {
        "id": "3f386398-6009-4128-a34f-8e282680f974",
        "title": "Environmental Science",
        "description": "Ethiopian Curriculum subject for Grade 4",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Environmental-Science-4/600/400",
        "grade": 4,
        "lessons": []
    },
    {
        "id": "9aacdd43-3ea6-4e1b-8b22-abd6c22e9593",
        "title": "General Business",
        "description": "Ethiopian Curriculum social science subject for Grade 12",
        "category": "Social Science",
        "image": "https://picsum.photos/seed/General-Business-12/600/400",
        "grade": 12,
        "lessons": []
    },
    {
        "id": "c5b3710f-6e5a-4da8-b0d5-12712b8360b0",
        "title": "General Business",
        "description": "Ethiopian Curriculum social science subject for Grade 11",
        "category": "Social Science",
        "image": "https://picsum.photos/seed/General-Business-11/600/400",
        "grade": 11,
        "lessons": []
    },
    {
        "id": "073fdec7-39b3-4935-bc9e-37c68266729a",
        "title": "General Science",
        "description": "Ethiopian Curriculum subject for Grade 5",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/General-Science-5/600/400",
        "grade": 5,
        "lessons": []
    },
    {
        "id": "535edadd-5cc6-4e57-b9e1-b8554e6cdade",
        "title": "General Science",
        "description": "Ethiopian Curriculum subject for Grade 6",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/General-Science-6/600/400",
        "grade": 6,
        "lessons": []
    },
    {
        "id": "ae30469c-0f75-4239-9550-967941b3e81e",
        "title": "Geography",
        "description": "Ethiopian Curriculum social science subject for Grade 11",
        "category": "Social Science",
        "image": "https://picsum.photos/seed/Geography-11/600/400",
        "grade": 11,
        "lessons": []
    },
    {
        "id": "0bea78f8-a5d9-4015-9651-aba341ac248d",
        "title": "Geography",
        "description": "Ethiopian Curriculum subject for Grade 10",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Geography-10/600/400",
        "grade": 10,
        "lessons": []
    },
    {
        "id": "26044837-3f99-4ed9-a86c-a24283ad4ee8",
        "title": "Geography",
        "description": "Ethiopian Curriculum subject for Grade 9",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Geography-9/600/400",
        "grade": 9,
        "lessons": []
    },
    {
        "id": "0128da53-c8e2-4ec3-ae14-7206714a0e3e",
        "title": "Geography",
        "description": "Ethiopian Curriculum social science subject for Grade 12",
        "category": "Social Science",
        "image": "https://picsum.photos/seed/Geography-12/600/400",
        "grade": 12,
        "lessons": []
    },
    {
        "id": "395efa72-d2fa-448f-9f4f-20fe68601345",
        "title": "Health and Physical Education",
        "description": "Ethiopian Curriculum subject for Grade 1",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Health-PE-1/600/400",
        "grade": 1,
        "lessons": []
    },
    {
        "id": "d1c18a1a-7a66-4da0-9160-a0a81d160d08",
        "title": "Health and Physical Education",
        "description": "Ethiopian Curriculum subject for Grade 7",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Health-PE-7/600/400",
        "grade": 7,
        "lessons": []
    },
    {
        "id": "65ba168f-8b00-44d4-9539-6eb8b65af2d5",
        "title": "Health and Physical Education",
        "description": "Ethiopian Curriculum subject for Grade 4",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Health-PE-4/600/400",
        "grade": 4,
        "lessons": []
    },
    {
        "id": "6d9bf8d3-3dfa-48b6-9232-be9cd49d0e18",
        "title": "Health and Physical Education",
        "description": "Ethiopian Curriculum subject for Grade 8",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Health-PE-8/600/400",
        "grade": 8,
        "lessons": []
    },
    {
        "id": "11feaeb7-9797-400b-a6da-1b9c60a22bc7",
        "title": "Health and Physical Education",
        "description": "Ethiopian Curriculum common subject for Grade 12",
        "category": "Common",
        "image": "https://picsum.photos/seed/Health-PE-12/600/400",
        "grade": 12,
        "lessons": []
    },
    {
        "id": "aea4bdce-95ce-482d-ad6f-68c4ac11f79c",
        "title": "Health and Physical Education",
        "description": "Ethiopian Curriculum subject for Grade 10",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Health-PE-10/600/400",
        "grade": 10,
        "lessons": []
    },
    {
        "id": "a3cd7b43-83ad-40c5-b254-17b976dfeb0b",
        "title": "Health and Physical Education",
        "description": "Ethiopian Curriculum subject for Grade 3",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Health-PE-3/600/400",
        "grade": 3,
        "lessons": []
    },
    {
        "id": "6c86017e-33f0-45e8-b691-788660f00563",
        "title": "Health and Physical Education",
        "description": "Ethiopian Curriculum subject for Grade 9",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Health-PE-9/600/400",
        "grade": 9,
        "lessons": []
    },
    {
        "id": "aa960f8a-4a0f-4330-929f-cbd997aa90fa",
        "title": "Health and Physical Education",
        "description": "Ethiopian Curriculum common subject for Grade 11",
        "category": "Common",
        "image": "https://picsum.photos/seed/Health-PE-11/600/400",
        "grade": 11,
        "lessons": []
    },
    {
        "id": "e35506ae-4411-405a-9048-55461addbf17",
        "title": "Health and Physical Education",
        "description": "Ethiopian Curriculum subject for Grade 2",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Health-PE-2/600/400",
        "grade": 2,
        "lessons": []
    },
    {
        "id": "cf4ad41c-6283-4817-af3b-11b9365e1975",
        "title": "Health and Physical Education",
        "description": "Ethiopian Curriculum subject for Grade 5",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Health-PE-5/600/400",
        "grade": 5,
        "lessons": []
    },
    {
        "id": "708f902d-60a9-4c16-9060-53176c850b67",
        "title": "Health and Physical Education",
        "description": "Ethiopian Curriculum subject for Grade 6",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Health-PE-6/600/400",
        "grade": 6,
        "lessons": []
    },
    {
        "id": "a61b9187-3dc2-45de-8ad9-8449e3e1022a",
        "title": "History",
        "description": "Ethiopian Curriculum subject for Grade 9",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/History-9/600/400",
        "grade": 9,
        "lessons": []
    },
    {
        "id": "94900f21-dfe4-4bf2-bb3f-be80f46e01ca",
        "title": "History",
        "description": "Ethiopian Curriculum subject for Grade 10",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/History-10/600/400",
        "grade": 10,
        "lessons": []
    },
    {
        "id": "8064d121-8468-4539-a64c-e679c30ef496",
        "title": "History",
        "description": "Ethiopian Curriculum social science subject for Grade 11",
        "category": "Social Science",
        "image": "https://picsum.photos/seed/History-11/600/400",
        "grade": 11,
        "lessons": []
    },
    {
        "id": "f253f93c-09eb-443a-b93c-c4796ba56b9b",
        "title": "History",
        "description": "Ethiopian Curriculum social science subject for Grade 12",
        "category": "Social Science",
        "image": "https://picsum.photos/seed/History-12/600/400",
        "grade": 12,
        "lessons": []
    },
    {
        "id": "155f04d0-4cdf-456e-ac6c-085e0b893913",
        "title": "Information Technology (IT)",
        "description": "Ethiopian Curriculum common subject for Grade 11",
        "category": "Common",
        "image": "https://picsum.photos/seed/IT-11/600/400",
        "grade": 11,
        "lessons": []
    },
    {
        "id": "49103b76-807c-4e6f-807b-17404465b04e",
        "title": "Information Technology (IT)",
        "description": "Ethiopian Curriculum subject for Grade 9",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/IT-9/600/400",
        "grade": 9,
        "lessons": []
    },
    {
        "id": "670405cb-669d-4e2c-b3e2-4614c8a8ad5e",
        "title": "Information Technology (IT)",
        "description": "Ethiopian Curriculum common subject for Grade 12",
        "category": "Common",
        "image": "https://picsum.photos/seed/IT-12/600/400",
        "grade": 12,
        "lessons": []
    },
    {
        "id": "99a47029-d31c-4818-87ff-b7f04d55a335",
        "title": "Information Technology (IT)",
        "description": "Ethiopian Curriculum subject for Grade 10",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/IT-10/600/400",
        "grade": 10,
        "lessons": []
    },
    {
        "id": "cea7f0a5-09d4-4bbc-890f-ed462d0aa94d",
        "title": "Mathematics",
        "description": "Ethiopian Curriculum subject for Grade 6",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Mathematics-6/600/400",
        "grade": 6,
        "lessons": []
    },
    {
        "id": "1c5999bc-3d69-47ea-9586-2458b2169a6e",
        "title": "Mathematics",
        "description": "Ethiopian Curriculum subject for Grade 7",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Mathematics-7/600/400",
        "grade": 7,
        "lessons": []
    },
    {
        "id": "2cd0c686-a6bc-4e01-8907-473fa26781ab",
        "title": "Mathematics",
        "description": "Ethiopian Curriculum subject for Grade 5",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Mathematics-5/600/400",
        "grade": 5,
        "lessons": []
    },
    {
        "id": "dd51fe7b-cc9c-4d23-b803-284468778cd5",
        "title": "Mathematics",
        "description": "Ethiopian Curriculum subject for Grade 8",
        "category": "Mathematics",
        "image": "https://picsum.photos/seed/Mathematics-8/600/400",
        "grade": 8,
        "lessons": [
             { "id": "textbook", "title": "Main Textbook", "pages": [
                `UNIT 1: RATIONAL NUMBERS

                1.1 Introduction to Rational Numbers

                In previous grades, you learned about integers and fractions. Rational numbers are an extension of these concepts.
                
                Definition: A rational number is any number that can be expressed as a fraction p/q, where p and q are integers and q is not equal to 0.
                
                The set of rational numbers is denoted by the symbol Q.
                
                Examples of rational numbers:
                - All integers are rational numbers: 5 can be written as 5/1, -3 can be written as -3/1.
                - All fractions are rational numbers: 1/2, 3/4, -7/5.
                - Terminating decimals are rational numbers: 0.5 can be written as 1/2, 0.75 can be written as 3/4.
                - Repeating decimals are rational numbers: 0.333... can be written as 1/3.
                
                The number line can be used to represent rational numbers. Positive rational numbers are to the right of zero, and negative rational numbers are to the left.`,
                `1.2 Operations on Rational Numbers

                1.2.1 Addition and Subtraction
                
                To add or subtract rational numbers, you must first find a common denominator.
                
                Rule: For any rational numbers a/b and c/d:
                a/b + c/d = (ad + bc) / bd
                a/b - c/d = (ad - bc) / bd
                
                Example 1: Add 1/3 and 2/5.
                Solution:
                The common denominator is 3 * 5 = 15.
                1/3 + 2/5 = (1*5 + 2*3) / (3*5) = (5 + 6) / 15 = 11/15.
                
                Example 2: Subtract 1/4 from 3/2.
                Solution:
                The common denominator is 4.
                3/2 - 1/4 = (3*2)/4 - 1/4 = 6/4 - 1/4 = 5/4.`,
                `1.2.2 Multiplication and Division

                Multiplication of rational numbers is straightforward. Multiply the numerators and multiply the denominators.
                
                Rule: For any rational numbers a/b and c/d:
                (a/b) * (c/d) = (a*c) / (b*d)
                
                Example 3: Multiply 2/3 by 4/5.
                Solution:
                (2/3) * (4/5) = (2 * 4) / (3 * 5) = 8/15.
                
                Division involves multiplying by the reciprocal of the second number.
                
                Rule: For any rational numbers a/b and c/d (where c is not 0):
                (a/b) / (c/d) = (a/b) * (d/c) = (a*d) / (b*c)
                
                Example 4: Divide 3/4 by 2/5.
                Solution:
                (3/4) / (2/5) = (3/4) * (5/2) = (3 * 5) / (4 * 2) = 15/8.`
             ] }
        ],
        modelExams: [
            { "id": "g8_math_model_1", "title": "Grade 8 Math Model Exam", "file": "model_maths.pdf" }
        ]
    },
    {
        "id": "f7e47e57-2227-47ac-b3e9-85912cc39550",
        "title": "Mathematics",
        "description": "Ethiopian Curriculum subject for Grade 4",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Mathematics-4/600/400",
        "grade": 4,
        "lessons": []
    },
    {
        "id": "1e8fb0e9-2817-4c65-8463-590b181ca46a",
        "title": "Mathematics",
        "description": "Ethiopian Curriculum subject for Grade 9",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Mathematics-9/600/400",
        "grade": 9,
        "lessons": []
    },
    {
        "id": "3dc473df-f6bf-487a-9d12-3b0ebdf675c8",
        "title": "Mathematics",
        "description": "Ethiopian Curriculum subject for Grade 10",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Mathematics-10/600/400",
        "grade": 10,
        "lessons": []
    },
    {
        "id": "8c47bcc9-0f5c-4a6b-84fa-33f10e0fde04",
        "title": "Mathematics",
        "description": "Ethiopian Curriculum subject for Grade 3",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Mathematics-3/600/400",
        "grade": 3,
        "lessons": []
    },
    {
        "id": "86277139-2d2b-4948-8b3a-263b2f5ac045",
        "title": "Mathematics",
        "description": "Ethiopian Curriculum common subject for Grade 11",
        "category": "Common",
        "image": "https://picsum.photos/seed/Mathematics-11/600/400",
        "grade": 11,
        "lessons": []
    },
    {
        "id": "f3f42b2b-b118-48e2-99d4-0c3edf6c6ebf",
        "title": "Mathematics",
        "description": "Ethiopian Curriculum subject for Grade 2",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Mathematics-2/600/400",
        "grade": 2,
        "lessons": []
    },
    {
        "id": "8dd78ae5-0ba2-41ef-aaac-d8847a167259",
        "title": "Mathematics",
        "description": "Ethiopian Curriculum common subject for Grade 12",
        "category": "Common",
        "image": "https://picsum.photos/seed/Mathematics-12/600/400",
        "grade": 12,
        "lessons": []
    },
    {
        "id": "81a2fc22-ac97-4eda-8ed0-65a65c627bb3",
        "title": "Mathematics",
        "description": "Ethiopian Curriculum subject for Grade 1",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Mathematics-1/600/400",
        "grade": 1,
        "lessons": []
    },
    {
        "id": "856f87b4-e2f7-45ad-bb7d-303977e3c09f",
        "title": "Moral Education",
        "description": "Ethiopian Curriculum subject for Grade 2",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Moral-Education-2/600/400",
        "grade": 2,
        "lessons": []
    },
    {
        "id": "e674b47d-6362-41fc-b4a5-acb038de4121",
        "title": "Moral Education",
        "description": "Ethiopian Curriculum subject for Grade 6",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Moral-Education-6/600/400",
        "grade": 6,
        "lessons": []
    },
    {
        "id": "5015c37d-b15e-4551-b228-e4712208ec29",
        "title": "Moral Education",
        "description": "Ethiopian Curriculum subject for Grade 4",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Moral-Education-4/600/400",
        "grade": 4,
        "lessons": []
    },
    {
        "id": "03989aa9-95e4-4500-b437-e93fecf49b83",
        "title": "Moral Education",
        "description": "Ethiopian Curriculum subject for Grade 1",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Moral-Education-1/600/400",
        "grade": 1,
        "lessons": []
    },
    {
        "id": "c7cb9992-f1ff-43ce-a3d8-4cb96f76ec71",
        "title": "Moral Education",
        "description": "Ethiopian Curriculum subject for Grade 3",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Moral-Education-3/600/400",
        "grade": 3,
        "lessons": []
    },
    {
        "id": "4000d001-33cf-43a8-a311-caa8e4787026",
        "title": "Moral Education",
        "description": "Ethiopian Curriculum subject for Grade 5",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Moral-Education-5/600/400",
        "grade": 5,
        "lessons": []
    },
    {
        "id": "ec00e284-a15c-406c-9d43-6b374e5eb061",
        "title": "Performing & Visual Art",
        "description": "Ethiopian Curriculum subject for Grade 3",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Art-3/600/400",
        "grade": 3,
        "lessons": []
    },
    {
        "id": "25d10f1e-cbf0-4637-97db-1cde2b83846e",
        "title": "Performing & Visual Art",
        "description": "Ethiopian Curriculum subject for Grade 2",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Art-2/600/400",
        "grade": 2,
        "lessons": []
    },
    {
        "id": "ac4a03f1-f87b-4f87-8b97-cde8f62d23e9",
        "title": "Performing & Visual Art",
        "description": "Ethiopian Curriculum subject for Grade 8",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Art-8/600/400",
        "grade": 8,
        "lessons": []
    },
    {
        "id": "6f66f0c7-03ac-45e0-aa34-72057435adcf",
        "title": "Performing & Visual Art",
        "description": "Ethiopian Curriculum subject for Grade 4",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Art-4/600/400",
        "grade": 4,
        "lessons": []
    },
    {
        "id": "67369253-7beb-4e5c-b184-b43e0f5e77cf",
        "title": "Performing & Visual Art",
        "description": "Ethiopian Curriculum subject for Grade 6",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Art-6/600/400",
        "grade": 6,
        "lessons": []
    },
    {
        "id": "87a81a86-342c-48fd-9663-72f089c3e4fe",
        "title": "Performing & Visual Art",
        "description": "Ethiopian Curriculum subject for Grade 7",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Art-7/600/400",
        "grade": 7,
        "lessons": []
    },
    {
        "id": "3e70025d-1e99-4e6f-819b-88a9b4f71909",
        "title": "Performing & Visual Art",
        "description": "Ethiopian Curriculum subject for Grade 1",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Art-1/600/400",
        "grade": 1,
        "lessons": []
    },
    {
        "id": "19825971-e3e2-45ff-b79c-57a19214bd60",
        "title": "Performing & Visual Art",
        "description": "Ethiopian Curriculum subject for Grade 5",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Art-5/600/400",
        "grade": 5,
        "lessons": []
    },
    {
        "id": "45e523a2-75fc-4336-9d17-e965a08c9bd9",
        "title": "Physics",
        "description": "Ethiopian Curriculum natural science subject for Grade 11",
        "category": "Natural Science",
        "image": "https://picsum.photos/seed/Physics-11/600/400",
        "grade": 11,
        "lessons": []
    },
    {
        "id": "44e00aa5-035e-4b73-924e-51ad7ff55a65",
        "title": "Physics",
        "description": "Ethiopian Curriculum subject for Grade 7",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Physics-7/600/400",
        "grade": 7,
        "lessons": []
    },
    {
        "id": "52469b40-97d2-4940-b6a7-b49964dac569",
        "title": "Physics",
        "description": "Ethiopian Curriculum subject for Grade 10",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Physics-10/600/400",
        "grade": 10,
        "lessons": []
    },
    {
        "id": "99fe2a5e-295c-4ad1-bf04-5fca089dfd8a",
        "title": "Physics",
        "description": "Ethiopian Curriculum subject for Grade 9",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Physics-9/600/400",
        "grade": 9,
        "lessons": []
    },
    {
        "id": "8d771d88-4674-4a2e-8e67-eb6a7f49a6d4",
        "title": "Physics",
        "description": "Ethiopian Curriculum natural science subject for Grade 12",
        "category": "Natural Science",
        "image": "https://picsum.photos/seed/Physics-12/600/400",
        "grade": 12,
        "lessons": []
    },
    {
        "id": "a2b55dd7-ee31-4ce0-8ec6-33cab4b112a5",
        "title": "Physics",
        "description": "Ethiopian Curriculum subject for Grade 8",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Physics-8/600/400",
        "grade": 8,
        "lessons": []
    },
    {
        "id": "de82f028-1ccb-4a24-90ee-75c06cb35bd5",
        "title": "Social Studies",
        "description": "Ethiopian Curriculum subject for Grade 5",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Social-Studies-5/600/400",
        "grade": 5,
        "lessons": []
    },
    {
        "id": "72defc30-4ba9-418e-a7eb-82c67d8ef14e",
        "title": "Social Studies",
        "description": "Ethiopian Curriculum subject for Grade 6",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Social-Studies-6/600/400",
        "grade": 6,
        "lessons": []
    },
    {
        "id": "82242314-3fa5-419e-99a5-84437877b1d1",
        "title": "Social Studies (History & Geography)",
        "description": "Ethiopian Curriculum subject for Grade 7",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Social-Studies-7/600/400",
        "grade": 7,
        "lessons": []
    },
    {
        "id": "06f6d758-1832-43d6-a0a8-bf0c663d7330",
        "title": "Social Studies (History & Geography)",
        "description": "Ethiopian Curriculum subject for Grade 8",
        "category": "Core Subject",
        "image": "https://picsum.photos/seed/Social-Studies-8/600/400",
        "grade": 8,
        "lessons": [
             { "id": "textbook", "title": "Main Textbook", "pages": ["Page 1 content here", "Page 2 content here"] }
        ]
    },
    {
        "id": "254497fa-5af1-4a7f-ae08-643e1d4f363c",
        "title": "Technical Drawing",
        "description": "Ethiopian Curriculum natural science subject for Grade 11",
        "category": "Natural Science",
        "image": "https://picsum.photos/seed/Technical-Drawing-11/600/400",
        "grade": 11,
        "lessons": []
    },
    {
        "id": "0456e87d-2694-4084-9141-a0cff164370f",
        "title": "Technical Drawing",
        "description": "Ethiopian Curriculum natural science subject for Grade 12",
        "category": "Natural Science",
        "image": "https://picsum.photos/seed/Technical-Drawing-12/600/400",
        "grade": 12,
        "lessons": []
    }
];

export const userProgress: UserProgress = {
    enrolledCourseIds: courses.map(c => c.id),
    completedLessonIds: { 'eng6': ['eng6-1'], 'math6': ['math6-1', 'math6-2'] },
};

// --- GRADES & QUIZZES ---
export let grades: Grade[] = [
  // Quarter 1 for Dawit Lemma
  { userid: 'user-student-g8-2', courseid: 'dd51fe7b-cc9c-4d23-b803-284468778cd5', courseTitle: 'Mathematics', grade: 88, quarter: 'Quarter 1', percentage: '88%' },
  { userid: 'user-student-g8-2', courseid: '06f6d758-1832-43d6-a0a8-bf0c663d7330', courseTitle: 'Social Studies (History & Geography)', grade: 92, quarter: 'Quarter 1', percentage: '92%' },
  { userid: 'user-student-g8-2', courseid: '47aac921-cd3c-4ae4-a0ce-339dc8d7f2f4', courseTitle: 'Biology', grade: 85, quarter: 'Quarter 1', percentage: '85%' },
  { userid: 'user-student-g8-2', courseid: 'a2b55dd7-ee31-4ce0-8ec6-33cab4b112a5', courseTitle: 'Physics', grade: 78, quarter: 'Quarter 1', percentage: '78%' },
  { userid: 'user-student-g8-2', courseid: '149e284d-90b0-45eb-adbb-6bacb14cbc83', courseTitle: 'Chemistry', grade: 82, quarter: 'Quarter 1', percentage: '82%' },
  { userid: 'user-student-g8-2', courseid: 'e227b294-d9b2-4709-aabb-1aa3de74c708', courseTitle: 'English', grade: 90, quarter: 'Quarter 1', percentage: '90%' },
  { userid: 'user-student-g8-2', courseid: '5b1def54-a5fc-4e20-95db-a45b78345599', courseTitle: 'Amharic', grade: 88, quarter: 'Quarter 1', percentage: '88%' },
  { userid: 'user-student-g8-2', courseid: 'bbb38435-7f61-49e8-8309-cb3e2e933ef4', courseTitle: 'Civics and Ethical Education', grade: 95, quarter: 'Quarter 1', percentage: '95%' },
  { userid: 'user-student-g8-2', courseid: 'ac4a03f1-f87b-4f87-8b97-cde8f62d23e9', courseTitle: 'Performing & Visual Art', grade: 89, quarter: 'Quarter 1', percentage: '89%' },
  { userid: 'user-student-g8-2', courseid: '6d9bf8d3-3dfa-48b6-9232-be9cd49d0e18', courseTitle: 'Health and Physical Education', grade: 93, quarter: 'Quarter 1', percentage: '93%' },

  // Quarter 2 for Dawit Lemma
  { userid: 'user-student-g8-2', courseid: 'dd51fe7b-cc9c-4d23-b803-284468778cd5', courseTitle: 'Mathematics', grade: 90, quarter: 'Quarter 2', percentage: '90%' },
  { userid: 'user-student-g8-2', courseid: '06f6d758-1832-43d6-a0a8-bf0c663d7330', courseTitle: 'Social Studies (History & Geography)', grade: 89, quarter: 'Quarter 2', percentage: '89%' },
  { userid: 'user-student-g8-2', courseid: '47aac921-cd3c-4ae4-a0ce-339dc8d7f2f4', courseTitle: 'Biology', grade: 87, quarter: 'Quarter 2', percentage: '87%' },
  { userid: 'user-student-g8-2', courseid: 'a2b55dd7-ee31-4ce0-8ec6-33cab4b112a5', courseTitle: 'Physics', grade: 81, quarter: 'Quarter 2', percentage: '81%' },
  { userid: 'user-student-g8-2', courseid: '149e284d-90b0-45eb-adbb-6bacb14cbc83', courseTitle: 'Chemistry', grade: 84, quarter: 'Quarter 2', percentage: '84%' },
  { userid: 'user-student-g8-2', courseid: 'e227b294-d9b2-4709-aabb-1aa3de74c708', courseTitle: 'English', grade: 91, quarter: 'Quarter 2', percentage: '91%' },
  { userid: 'user-student-g8-2', courseid: '5b1def54-a5fc-4e20-95db-a45b78345599', courseTitle: 'Amharic', grade: 86, quarter: 'Quarter 2', percentage: '86%' },
  { userid: 'user-student-g8-2', courseid: 'bbb38435-7f61-49e8-8309-cb3e2e933ef4', courseTitle: 'Civics and Ethical Education', grade: 93, quarter: 'Quarter 2', percentage: '93%' },
  { userid: 'user-student-g8-2', courseid: 'ac4a03f1-f87b-4f87-8b97-cde8f62d23e9', courseTitle: 'Performing & Visual Art', grade: 92, quarter: 'Quarter 2', percentage: '92%' },
  { userid: 'user-student-g8-2', courseid: '6d9bf8d3-3dfa-48b6-9232-be9cd49d0e18', courseTitle: 'Health and Physical Education', grade: 95, quarter: 'Quarter 2', percentage: '95%' },
];

export let assessments: Assessment[] = [
    { assessment_id: 'asm-math-q1-1', courseid: 'dd51fe7b-cc9c-4d23-b803-284468778cd5', assessment_name: 'Quiz 1', max_score: 20, quarter: 'Quarter 1' },
    { assessment_id: 'asm-math-q1-2', courseid: 'dd51fe7b-cc9c-4d23-b803-284468778cd5', assessment_name: 'Midterm Exam', max_score: 50, quarter: 'Quarter 1' },
    { assessment_id: 'asm-math-q1-3', courseid: 'dd51fe7b-cc9c-4d23-b803-284468778cd5', assessment_name: 'Project', max_score: 30, quarter: 'Quarter 1' },
    { assessment_id: 'asm-social-q1-1', courseid: '06f6d758-1832-43d6-a0a8-bf0c663d7330', assessment_name: 'Map Quiz', max_score: 25, quarter: 'Quarter 1' },
    { assessment_id: 'asm-social-q1-2', courseid: '06f6d758-1832-43d6-a0a8-bf0c663d7330', assessment_name: 'Midterm', max_score: 75, quarter: 'Quarter 1' },
    { assessment_id: 'asm-physics-q1-1', courseid: 'a2b55dd7-ee31-4ce0-8ec6-33cab4b112a5', assessment_name: 'Quiz 1', max_score: 20, quarter: 'Quarter 1' },
    // Grade 10 Assessments
    { assessment_id: 'asm-chem-g10-q1-1', courseid: 'eb764782-278e-4c61-acbb-73a7035990a6', assessment_name: 'Quiz 1', max_score: 20, quarter: 'Quarter 1' },
    { assessment_id: 'asm-chem-g10-q1-2', courseid: 'eb764782-278e-4c61-acbb-73a7035990a6', assessment_name: 'Midterm', max_score: 80, quarter: 'Quarter 1' },
    { assessment_id: 'asm-bio-g10-q1-1', courseid: 'c77816a1-f017-4890-9c36-1b1d36394bab', assessment_name: 'Lab Report', max_score: 40, quarter: 'Quarter 1' },
    { assessment_id: 'asm-bio-g10-q1-2', courseid: 'c77816a1-f017-4890-9c36-1b1d36394bab', assessment_name: 'Final Exam', max_score: 60, quarter: 'Quarter 1' },
];

export let studentAssessments: StudentAssessment[] = [
    // Scores for Dawit Lemma (user-student-g8-2)
    { student_assessment_id: 'sa-1', userid: 'user-student-g8-2', assessment_id: 'asm-math-q1-1', student_score: 18 },
    { student_assessment_id: 'sa-2', userid: 'user-student-g8-2', assessment_id: 'asm-math-q1-2', student_score: 42 },
    { student_assessment_id: 'sa-3', userid: 'user-student-g8-2', assessment_id: 'asm-math-q1-3', student_score: 28 },
    { student_assessment_id: 'sa-4', userid: 'user-student-g8-2', assessment_id: 'asm-social-q1-1', student_score: 23 },
    { student_assessment_id: 'sa-5', userid: 'user-student-g8-2', assessment_id: 'asm-social-q1-2', student_score: 69 },
    
    // Scores for Genet Kebede (user-student-g8-1)
    { student_assessment_id: 'sa-6', userid: 'user-student-g8-1', assessment_id: 'asm-math-q1-1', student_score: 15 },
    { student_assessment_id: 'sa-7', userid: 'user-student-g8-1', assessment_id: 'asm-math-q1-2', student_score: 35 },
    { student_assessment_id: 'sa-8', userid: 'user-student-g8-1', assessment_id: 'asm-social-q1-1', student_score: 20 },
    { student_assessment_id: 'sa-9', userid: 'user-student-g8-1', assessment_id: 'asm-social-q1-2', student_score: 60 },

    // Scores for Feven Teshome (user-student-g8-3)
    { student_assessment_id: 'sa-10', userid: 'user-student-g8-3', assessment_id: 'asm-math-q1-1', student_score: 20 },
    { student_assessment_id: 'sa-11', userid: 'user-student-g8-3', assessment_id: 'asm-math-q1-2', student_score: 48 },
    { student_assessment_id: 'sa-12', userid: 'user-student-g8-3', assessment_id: 'asm-math-q1-3', student_score: 30 },
    { student_assessment_id: 'sa-13', userid: 'user-student-g8-3', assessment_id: 'asm-social-q1-1', student_score: 25 },
    { student_assessment_id: 'sa-14', userid: 'user-student-g8-3', assessment_id: 'asm-social-q1-2', student_score: 72 },

    // Scores for Mekdes Hailu (user-student-g9-1)
    { student_assessment_id: 'sa-15', userid: 'user-student-g9-1', assessment_id: 'asm-physics-q1-1', student_score: 19 },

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

    









