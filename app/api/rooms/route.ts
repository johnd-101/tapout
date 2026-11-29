import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ADMIN_EMAIL } from '@/lib/supabase';

export async function GET() {
  try {
    const rooms = await prisma.room.findMany({ orderBy: { createdAt: 'asc' } });
    return NextResponse.json(rooms);
  } catch {
    // fallback for demo without DB
    return NextResponse.json([
      { id: '1', name: 'general', slug: 'general', isPrivate: false },
      { id: '2', name: 'tech-talk', slug: 'tech-talk', isPrivate: false },
      { id: '3', name: 'over-private', slug: 'over-private', isPrivate: true, accessCode: 'OVER-2024', createdByAdmin: true },
    ]);
  }
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const userEmail = req.headers.get('x-user-email') || body.createdBy;

  if (body.isPrivate && userEmail?.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
    return NextResponse.json({ error: 'Only johndmtn@gmail.com can create private rooms' }, { status: 403 });
  }

  try {
    const room = await prisma.room.create({
      data: {
        name: body.name,
        slug: body.name.toLowerCase().replace(/\s+/g, '-'),
        description: body.description,
        isPrivate: !!body.isPrivate,
        accessCode: body.isPrivate ? body.accessCode : null,
        createdByAdmin: userEmail?.toLowerCase() === ADMIN_EMAIL.toLowerCase(),
        createdBy: userEmail,
      }
    });
    return NextResponse.json(room);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
