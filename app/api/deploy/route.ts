import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    projectId: 'wvjwfaogmjgpoykwylpn',
    projectUrl: 'https://wvjwfaogmjgpoykwylpn.supabase.co',
    sqlFile: 'supabase/realtime-wvjwfaogmjgpoykwylpn.sql',
    sqlEditor: 'https://app.supabase.com/project/wvjwfaogmjgpoykwylpn/sql/new',
    deploySteps: [
      '1. Run supabase/realtime-wvjwfaogmjgpoykwylpn.sql in SQL Editor',
      '2. Enable Realtime in Dashboard > Database > Realtime',
      '3. Deploy to Vercel with env vars',
      '4. Deploy server/ to Render/Railway'
    ]
  });
}
