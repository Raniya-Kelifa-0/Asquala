
import { NextRequest, NextResponse } from 'next/server';
import { users } from '@/lib/data';
import { authenticate } from '@/lib/auth';
import type { User } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';

export async function POST(req: NextRequest) {
    const auth = await authenticate(req);
    if (auth.error || auth.user?.role !== 'admin') {
        return NextResponse.json({ error: auth.error || 'Forbidden' }, { status: 401 });
    }

    try {
        const body = await req.json();
        const { name, email, phoneNumber, subjects, classesTaught, homeroomGrade, homeroomSection } = body;
        
        if (!name || !phoneNumber) {
            return NextResponse.json({ error: 'Name and Phone Number are required.' }, { status: 400 });
        }
        
        const username = `${name.split(' ')[0].charAt(0).toLowerCase()}.${name.split(' ').slice(-1)[0].toLowerCase()}`;
        const existingUser = users.find(u => u.username === username);

        if (existingUser) {
            return NextResponse.json({ error: `Username '${username}' already exists.` }, { status: 409 });
        }

        const newTeacher: User = {
            id: uuidv4(),
            name,
            username,
            email: email || `${username}@asquala.edu`,
            role: 'teacher',
            phone_number: phoneNumber,
            subjects,
            classestaught: classesTaught,
            homeroom_grade: homeroomGrade,
            homeroom_section: homeroomSection,
            avatarurl: `https://api.dicebear.com/8.x/micah/svg?seed=${encodeURIComponent(name)}`,
            registrationDate: new Date().toISOString(),
            teacherid: `T-${String(Math.floor(Math.random() * 900) + 100)}`,
        };
        
        // This is a mock API, so we'll just add it to the in-memory array
        users.push(newTeacher);

        return NextResponse.json({ 
            message: 'Teacher registered successfully',
            username: newTeacher.username,
            password: 'password', // In a real app, this would be handled securely
            teacher: newTeacher
        }, { status: 201 });

    } catch (e: any) {
        return NextResponse.json({ error: `Failed to register teacher: ${e.message}` }, { status: 500 });
    }
}
