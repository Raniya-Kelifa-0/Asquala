
import { NextRequest, NextResponse } from 'next/server';
import { users } from '@/lib/data'; // Assuming users data is available for mocking

async function sendSms(phoneNumber: string, message: string) {
  const token = process.env.SMS_TOKEN;
  if (!token) {
    console.error('SMS_TOKEN is not defined in environment variables.');
    return { success: false, error: 'SMS service is not configured.' };
  }

  // Normalize phone number
  let normalizedPhone = phoneNumber.trim().replace(/\s+/g, '');
  if (normalizedPhone.startsWith('0')) {
    normalizedPhone = `+251${normalizedPhone.substring(1)}`;
  } else if (!normalizedPhone.startsWith('+251')) {
    normalizedPhone = `+251${normalizedPhone}`;
  }

  const url = `https://api.geezsms.com/api/v1/sms/send?token=${token}&phone=${encodeURIComponent(normalizedPhone)}&msg=${encodeURIComponent(message)}`;

  try {
    const response = await fetch(url, { method: 'GET' });
    if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.message || 'Unknown SMS API error');
    }
    console.log('SMS sent successfully to:', normalizedPhone);
    return { success: true };
  } catch (error) {
    console.error('Error sending SMS:', error);
    return { success: false, error: 'Failed to connect to SMS service.' };
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const authorization = req.headers.get('authorization');

    if (!authorization) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    // Set password to phone number
    const { phoneNumber } = body;
    if (!phoneNumber) {
      return NextResponse.json({ error: 'Phone number is required to set it as a password.' }, { status: 400 });
    }
    
    const payload = {
        ...body,
        password: phoneNumber, // Use phone number as password
        homeroomGrade: body.isHomeroomTeacher ? body.homeroomGrade : null,
        homeroomSection: body.isHomeroomTeacher ? body.homeroomSection : null,
    };
    
    const backendApiUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL;
    if (!backendApiUrl) {
      console.error('Backend API URL is not defined in environment variables.');
      return NextResponse.json({ error: 'Internal Server Configuration Error' }, { status: 500 });
    }

    const response = await fetch(`${backendApiUrl}/registerTeacher`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': authorization,
        'ngrok-skip-browser-warning': 'true',
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json({ error: data.error || 'Failed to register teacher' }, { status: response.status });
    }

    // Send SMS with credentials
    if (data.username && data.password) {
      const message = `Welcome to Asquala! Your teacher portal login details are: Username: ${data.username} Password: ${data.password}`;
      await sendSms(phoneNumber, message);
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('Error registering teacher:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
