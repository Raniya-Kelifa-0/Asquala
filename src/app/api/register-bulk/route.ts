
import { NextRequest, NextResponse } from 'next/server';
import { users } from '@/lib/data';
import { authenticate } from '@/lib/auth';
import Papa from 'papaparse';
import type { User } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';

export async function POST(req: NextRequest) {
    const auth = await authenticate(req);
    if (auth.error || auth.user?.role !== 'admin') {
        return NextResponse.json({ error: auth.error || 'Forbidden' }, { status: 401 });
    }

    try {
        const formData = await req.formData();
        const file = formData.get('file') as File | null;

        if (!file) {
            return NextResponse.json({ error: 'No file provided' }, { status: 400 });
        }

        const fileContent = await file.text();

        const results = Papa.parse(fileContent, { header: true });

        let successful = 0;
        let failed = 0;
        const errors: string[] = [];

        results.data.forEach((row: any, index: number) => {
            const { name, grade, section, homeroomTeacher, guardianPhoneNumber } = row;
            if (!name || !grade || !section) {
                failed++;
                errors.push(`Row ${index + 2}: Missing required fields (name, grade, section).`);
                return;
            }

            const username = `${name.split(' ')[0].charAt(0).toLowerCase()}.${name.split(' ').slice(-1)[0].toLowerCase()}`;
            const existingUser = users.find(u => u.username === username);
            if (existingUser) {
                failed++;
                errors.push(`Row ${index + 2}: Username '${username}' already exists.`);
                return;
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
                guardian_phone_number: [guardianPhoneNumber],
                avatarurl: `https://api.dicebear.com/8.x/micah/svg?seed=${encodeURIComponent(name)}`,
                registrationDate: new Date().toISOString(),
                studentid: `ST-${grade.replace('Grade ', '')}-${String(index + 1).padStart(3, '0')}`,
                averagescore: 0,
            };

            users.push(newUser);
            successful++;
        });

        return NextResponse.json({ successful, failed, errors });

    } catch (e: any) {
        return NextResponse.json({ error: `Failed to process file: ${e.message}` }, { status: 500 });
    }
}
