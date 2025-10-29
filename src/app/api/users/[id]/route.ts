
import { NextRequest, NextResponse } from 'next/server';
import { users } from '@/lib/data';
import { authenticate } from '@/lib/auth';

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
    const auth = await authenticate(req);
    if (auth.error || auth.user?.role !== 'admin') {
        return NextResponse.json({ error: auth.error || 'Forbidden' }, { status: auth.error ? 401 : 403 });
    }

    try {
        const { id } = params;
        const body = await req.json();
        
        const userIndex = users.findIndex(u => u.id === id);

        if (userIndex === -1) {
            return NextResponse.json({ error: 'User not found' }, { status: 404 });
        }
        
        // Ensure array fields are handled correctly
        const classestaught = Array.isArray(body.classestaught) ? body.classestaught : [];
        const subjects = Array.isArray(body.subjects) ? body.subjects : [];
        const guardian_phone_number = Array.isArray(body.guardian_phone_number) ? body.guardian_phone_number : (body.guardian_phone_number ? [body.guardian_phone_number] : []);

        users[userIndex] = { 
            ...users[userIndex], 
            ...body,
            classestaught,
            subjects,
            guardian_phone_number
        };

        return NextResponse.json(users[userIndex]);
    } catch (e: any) {
        return NextResponse.json({ error: `Failed to process request: ${e.message}` }, { status: 400 });
    }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
    const auth = await authenticate(req);
    if (auth.error || auth.user?.role !== 'admin') {
        return NextResponse.json({ error: auth.error || 'Forbidden' }, { status: auth.error ? 401 : 403 });
    }
    
    const { id } = params;
    const userIndex = users.findIndex(u => u.id === id);

    if (userIndex === -1) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    users.splice(userIndex, 1);

    return NextResponse.json({ success: true, message: "User deleted successfully." });
}
