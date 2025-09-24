
import { NextRequest, NextResponse } from 'next/server';
import Papa from 'papaparse';
import { Readable } from 'stream';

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
