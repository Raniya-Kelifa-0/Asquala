
import { NextRequest, NextResponse } from 'next/server';
import Papa from 'papaparse';
import { Readable } from 'stream';

async function sendSms(phoneNumber: string, message: string) {
    const token = process.env.SMS_TOKEN;
    if (!token) {
        console.error('SMS_TOKEN is not defined.');
        return;
    }
    let normalizedPhone = phoneNumber.trim().replace(/\s+/g, '');
    if (normalizedPhone.startsWith('0')) {
        normalizedPhone = `+251${normalizedPhone.substring(1)}`;
    } else if (!normalizedPhone.startsWith('+251')) {
        normalizedPhone = `+251${normalizedPhone}`;
    }
    const url = `https://api.geezsms.com/api/v1/sms/send?token=${token}&phone=${encodeURIComponent(normalizedPhone)}&msg=${encodeURIComponent(message)}`;
    try {
        await fetch(url);
    } catch (error) {
        console.error(`Failed to send SMS to ${normalizedPhone}:`, error);
    }
}

async function registerTeacher(teacherData: any, token: string) {
    const backendApiUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL;
    if (!backendApiUrl) {
        return { success: false, error: 'Internal Server Configuration Error' };
    }

    try {
        const response = await fetch(`${backendApiUrl}/registerTeacher`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
                'ngrok-skip-browser-warning': 'true',
            },
            body: JSON.stringify(teacherData),
        });

        const result = await response.json();

        if (!response.ok) {
            return { success: false, error: result.error || 'Failed to register' };
        }
        
        // Send SMS with credentials on successful registration
        if (result.username && result.password && teacherData.phoneNumber) {
            const message = `Welcome to Asquala! Your teacher portal login details are: Username: ${result.username} Password: ${result.password}`;
            await sendSms(teacherData.phoneNumber, message);
        }

        return { success: true, data: result };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}

export async function POST(req: NextRequest) {
  try {
    const token = req.headers.get('authorization')?.split(' ')[1];
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const fileBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(fileBuffer);
    const fileStream = Readable.from(buffer);

    return new Promise((resolve) => {
        let successful = 0;
        let failed = 0;
        const errors: string[] = [];
        
        Papa.parse(fileStream, {
            header: true,
            skipEmptyLines: true,
            step: async (results, parser) => {
                parser.pause();
                try {
                    const teacher = results.data as any;
                    const isHomeroom = teacher.isHomeroomTeacher?.toUpperCase() === 'TRUE';

                    const registrationResult = await registerTeacher({
                        name: teacher.name,
                        email: teacher.email,
                        phoneNumber: teacher.phoneNumber,
                        password: teacher.phoneNumber, // Use phone number as password
                        subjects: teacher.subjects?.split(',').map((s: string) => s.trim()).filter(Boolean) || [],
                        classesTaught: teacher.classesTaught?.split(',').map((c: string) => c.trim()).filter(Boolean) || [],
                        homeroomGrade: isHomeroom ? teacher.homeroomGrade : null,
                        homeroomSection: isHomeroom ? teacher.homeroomSection : null,
                    }, token);

                    if (registrationResult.success) {
                        successful++;
                    } else {
                        failed++;
                        errors.push(`Row for ${teacher.name || 'N/A'}: ${registrationResult.error}`);
                    }
                } catch (e: any) {
                    failed++;
                    errors.push(`Row processing error: ${e.message}`);
                }
                parser.resume();
            },
            complete: () => {
                resolve(NextResponse.json({
                    message: "Bulk registration process completed.",
                    successful,
                    failed,
                    errors: errors.slice(0, 10)
                }));
            },
            error: (error: Error) => {
                resolve(NextResponse.json({ error: `CSV Parsing Error: ${error.message}` }, { status: 400 }));
            }
        });
    });

  } catch (error: any) {
    console.error('Bulk teacher registration error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
