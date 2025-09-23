import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcrypt';
import pool from '@/lib/db';
import { authenticate } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const user = await authenticate(req);
  if (!user || user.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  try {
    const {
      name,
      grade,
      section,
      homeroomTeacher,
      attendancePercentage = 0,
      averageScore = 0,
      feeStatus = 'unpaid',
      teacherId,
      subjects = [],
      classesTaught = []
    } = await req.json();

    if (!name || !grade || !section || !homeroomTeacher) {
      return NextResponse.json({ error: 'Name, grade, section, and homeroomTeacher are required' }, { status: 400 });
    }

    const username = name.toLowerCase().replace(/\s+/g, '') + Math.floor(Math.random() * 1000);
    const password = 'User123!'; // default password
    const hashedPassword = await bcrypt.hash(password, 10);
    const id = uuidv4();
    const studentId = uuidv4();

    await pool.query(
      `INSERT INTO users
      (id, username, name, password, role, grade, section, homeroomTeacher,
       attendancePercentage, averageScore, feeStatus, teacherId, subjects, classestaught, studentid, email, avatarurl)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)`,
      [
        id,
        username,
        name,
        hashedPassword,
        'student',
        grade,
        section,
        homeroomTeacher,
        attendancePercentage,
        averageScore,
        feeStatus,
        teacherId || null,
        JSON.stringify(subjects),
        JSON.stringify(classesTaught),
        studentId,
        '',
        ''
      ]
    );

    return NextResponse.json({ 
      message: 'Student registered successfully', 
      username, 
      password 
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: 'DB error' }, { status: 500 });
  }
}
