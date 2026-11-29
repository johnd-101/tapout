import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(req: NextRequest) {
  const roomId = req.nextUrl.searchParams.get('roomId');
  if (!roomId) return NextResponse.json([]);
  try {
    const msgs = await prisma.message.findMany({ where: { roomId }, orderBy: { createdAt: 'asc' }, take: 100 });
    return NextResponse.json(msgs);
  } catch { return NextResponse.json([]); }
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  try {
    const msg = await prisma.message.create({
      data: { content: body.content, roomId: body.roomId, userEmail: body.userEmail }
    });
    return NextResponse.json(msg);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
