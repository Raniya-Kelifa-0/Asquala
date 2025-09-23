
import { NextRequest, NextResponse } from 'next/server';
import Papa from 'papaparse';
import { Readable } from 'stream';

// Function to normalize Ethiopian phone numbers
function normalizePhoneNumber(phone: string): string {
    let normalizedPhone = phone.trim().replace(/\s+/g, ''); // Remove whitespace

    // If it already starts with '+251', it's correct
    if (normalizedPhone.startsWith('+251')) {
        return normalizedPhone;
    }

    // Remove leading '+' if it exists for other cases
    if (normalizedPhone.startsWith('+')) {
        normalizedPhone = normalizedPhone.substring(1);
    }

    // Handle numbers that start with '251' but are missing the '+'
    if (normalizedPhone.startsWith('251')) {
        return `+${normalizedPhone}`;
    }

    // Handle numbers starting with '09' or '07'
    if (normalizedPhone.startsWith('09') || normalizedPhone.startsWith('07')) {
        return `+251${normalizedPhone.substring(1)}`;
    }

    // Handle numbers missing the leading '0' (e.g., 912345678)
    if (normalizedPhone.length === 9 && (normalizedPhone.startsWith('9') || normalizedPhone.startsWith('7'))) {
        return `+251${normalizedPhone}`;
    }
    
    // Return original if it doesn't match known patterns, though it might fail
    return phone;
}


// This function simulates calling your single student registration endpoint
async function registerStudent(studentData: any, token: string) {
    const backendApiUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL;
    if (!backendApiUrl) {
        console.error('Backend API URL is not defined.');
        return { success: false, error: 'Internal Server Configuration Error' };
    }

    try {
        const response = await fetch(`${backendApiUrl}/registerStudent`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
                'ngrok-skip-browser-warning': 'true',
            },
            body: JSON.stringify(studentData),
        });

        const result = await response.json();

        if (!response.ok) {
            return { success: false, error: result.error || 'Failed to register' };
        }

        // Send SMS logic
        if (result.username && result.password && studentData.guardianPhoneNumber) {
            const normalizedPhone = normalizePhoneNumber(studentData.guardianPhoneNumber);
            await sendSms(normalizedPhone, `Welcome to Asquala! Your child's login details are: Username: ${result.username} Password: ${result.password}`);
        }

        return { success: true, data: result };
    } catch (error: any) {
        return { success: false, error: error.message };
    }
}

async function sendSms(phoneNumber: string, message: string) {
    const smsToken = process.env.SMS_TOKEN;
    if (!smsToken) {
        console.error('SMS_TOKEN is not defined in environment variables.');
        return;
    }
    const url = `https://api.geezsms.com/api/v1/sms/send?token=${smsToken}&phone=${encodeURIComponent(phoneNumber)}&msg=${encodeURIComponent(message)}`;
    try {
        await fetch(url, { method: 'GET' });
    } catch (error) {
        console.error('Failed to send SMS:', error);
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

    return new Promise((resolve, reject) => {
        let successful = 0;
        let failed = 0;
        const errors: string[] = [];
        
        Papa.parse(fileStream, {
            header: true,
            skipEmptyLines: true,
            worker: true,
            step: async (results, parser) => {
                parser.pause();
                try {
                    const student = results.data as any; // Type assertion
                    const registrationResult = await registerStudent({
                        name: student.name,
                        grade: student.grade,
                        section: student.section,
                        homeroomTeacher: student.homeroomTeacher,
                        guardianPhoneNumber: student.guardianPhoneNumber,
                    }, token);

                    if (registrationResult.success) {
                        successful++;
                    } else {
                        failed++;
                        errors.push(`Row ${results.meta.cursor}: ${registrationResult.error}`);
                    }
                } catch (e: any) {
                    failed++;
                    errors.push(`Row ${results.meta.cursor}: ${e.message}`);
                }
                parser.resume();
            },
            complete: () => {
                resolve(NextResponse.json({
                    message: "Bulk registration process completed.",
                    successful,
                    failed,
                    errors: errors.slice(0, 10) // Return first 10 errors
                }));
            },
            error: (error: Error) => {
                reject(NextResponse.json({ error: `CSV Parsing Error: ${error.message}` }, { status: 400 }));
            }
        });
    });

  } catch (error: any) {
    console.error('Bulk registration error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
