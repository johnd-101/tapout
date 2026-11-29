import { NextRequest, NextResponse } from 'next/server';
import { ADMIN_EMAIL } from '@/lib/supabase';

export async function POST(req: NextRequest) {
  const { email, key } = await req.json();
  if (email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
    return NextResponse.json({ isAdmin: false, error: `Access Denied: Only ${ADMIN_EMAIL} has administrator rights` }, { status: 403 });
  }
  // Simple key check - replace with real secret check
  if (key !== process.env.ADMIN_KEY && key !== 'OVER-ADMIN-2024') {
    return NextResponse.json({ isAdmin: false, error: 'Invalid admin key' }, { status: 403 });
  }
  return NextResponse.json({ isAdmin: true, email: ADMIN_EMAIL });
}
