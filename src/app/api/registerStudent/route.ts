import { NextResponse } from 'next/server';

async function sendSms(phoneNumber: string, message: string) {
  const token = process.env.SMS_TOKEN;
  if (!token) {
    console.error('SMS_TOKEN is not defined in environment variables.');
    // Fail silently in the context of student registration, but log the error.
    return { success: false, error: 'SMS service is not configured.' };
  }

  const url = `https://api.geezsms.com/api/v1/sms/send?token=${token}&phone=${encodeURIComponent(phoneNumber)}&msg=${encodeURIComponent(message)}`;

  try {
    const response = await fetch(url, { method: 'GET' });
    const result = await response.json(); // Assuming the API returns JSON

    if (response.ok && result.success) { // Adjust based on actual API response structure
      console.log('SMS sent successfully to:', phoneNumber);
      return { success: true };
    } else {
      console.error('Failed to send SMS:', result);
      return { success: false, error: result.message || 'Unknown SMS API error' };
    }
  } catch (error) {
    console.error('Error sending SMS:', error);
    return { success: false, error: 'Failed to connect to SMS service.' };
  }
}


export async function POST(req: Request) {
  try {
    const {
      name,
      grade,
      section,
      homeroomTeacher,
      guardianPhoneNumber,
    } = await req.json();

    if (!name || !grade || !section || !homeroomTeacher || !guardianPhoneNumber) {
      return NextResponse.json({ error: 'Name, grade, section, homeroom teacher, and guardian phone number are required' }, { status: 400 });
    }

    const backendApiUrl = process.env.NEXT_PUBLIC_BACKEND_API_URL;
     if (!backendApiUrl) {
      console.error('Backend API URL is not defined in environment variables.');
      return NextResponse.json({ error: 'Internal Server Configuration Error' }, { status: 500 });
    }

    const token = req.headers.get('authorization');
     if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 1. Register the student by calling the backend
    const registerResponse = await fetch(`${backendApiUrl}/registerStudent`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': token,
        'ngrok-skip-browser-warning': 'true',
      },
      body: JSON.stringify({
        name,
        grade,
        section,
        homeroomTeacher,
        guardianPhoneNumber,
      }),
    });

    const registrationData = await registerResponse.json();

    if (!registerResponse.ok) {
        return NextResponse.json({ error: registrationData.error || 'Failed to register student' }, { status: registerResponse.status });
    }
    
    const { username, password } = registrationData;

    // 2. Send SMS with the new credentials
    if (username && password) {
      const message = `Welcome to Asquala! Your child's login details are: Username: ${username} Password: ${password}`;
      await sendSms(guardianPhoneNumber, message);
    }

    // 3. Return the credentials to the admin UI for confirmation/backup
    return NextResponse.json(registrationData);

  } catch (err: any) {
    console.error('Error in registerStudent proxy route:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
