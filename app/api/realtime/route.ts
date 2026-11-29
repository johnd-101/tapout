import { NextResponse } from 'next/server';

// Health check for realtime
export async function GET() {
  return NextResponse.json({
    supabaseRealtime: 'enabled via supabase/realtime.sql - run in Supabase SQL editor',
    socketIo: {
      server: 'server/index.js',
      url: process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:4000',
      run: 'cd server && npm install && npm start'
    },
    admin: 'johndmtn@gmail.com'
  });
}
