
import { NextRequest, NextResponse } from 'next/server';
import Papa from 'papaparse';
import { Readable } from 'stream';

// This is a placeholder for the actual API call to your backend
async function scheduleExam(examData: any, token: string) {
    const backendApiUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL;
    if (!backendApiUrl) {
        return { success: false, error: 'Internal Server Configuration Error' };
    }
    
    // The backend expects startdate and enddate. We'll set them to be the same.
    const payload = {
      ...examData,
      enddate: examData.startdate, 
      status: 'Scheduled'
    };

    try {
        const response = await fetch(`${backendApiUrl}/exams`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
                'ngrok-skip-browser-warning': 'true',
            },
            body: JSON.stringify(payload),
        });

        const result = await response.json();

        if (!response.ok) {
            return { success: false, error: result.error || 'Failed to schedule exam' };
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
                    const exam = results.data as any;
                    const registrationResult = await scheduleExam({
                        name: exam.name,
                        grade: exam.grade,
                        section: exam.section,
                        subject: exam.subject,
                        startdate: exam.startdate,
                    }, token);

                    if (registrationResult.success) {
                        successful++;
                    } else {
                        failed++;
                        errors.push(`Row for ${exam.name || 'N/A'}: ${registrationResult.error}`);
                    }
                } catch (e: any) {
                    failed++;
                    errors.push(`Row processing error: ${e.message}`);
                }
                parser.resume();
            },
            complete: () => {
                resolve(NextResponse.json({
                    message: "Bulk exam scheduling process completed.",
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
    console.error('Bulk exam scheduling error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

    