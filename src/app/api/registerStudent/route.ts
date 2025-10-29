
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
        const { name, grade, section, homeroomTeacher, guardianPhoneNumber } = body;
        
        if (!name || !grade || !section || !guardianPhoneNumber) {
            return NextResponse.json({ error: 'Missing required fields.' }, { status: 400 });
        }
        
        const username = `${name.split(' ')[0].charAt(0).toLowerCase()}.${name.split(' ').slice(-1)[0].toLowerCase()}`;
        const existingUser = users.find(u => u.username === username);

        if (existingUser) {
            return NextResponse.json({ error: `Username '${username}' already exists.` }, { status: 409 });
        }

        const newUser: User = {
            id: uuidv4(),
            name,
            username,
            email: `${username}@asquala.edu`,
            role: 'student',
            grade,
            section,
            homeroomTeacher: homeroomTeacher,
            guardian_phone_number: Array.isArray(guardianPhoneNumber) ? guardianPhoneNumber : [guardianPhoneNumber],
            avatarurl: `https://api.dicebear.com/8.x/micah/svg?seed=${encodeURIComponent(name)}`,
            registrationDate: new Date().toISOString(),
            studentid: `ST-${grade.replace('Grade ', '')}-${String(users.filter(u=>u.role==='student').length + 1).padStart(3, '0')}`,
            averagescore: 0,
        };
        
        users.push(newUser);

        return NextResponse.json({ 
            message: 'Student registered successfully',
            username: newUser.username,
            password: 'password', // This is a mock password. In a real app, handle securely.
            student: newUser
        }, { status: 201 });

    } catch (e: any) {
        return NextResponse.json({ error: `Failed to register student: ${e.message}` }, { status: 500 });
    }
}
