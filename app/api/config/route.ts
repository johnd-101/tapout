import { NextResponse } from 'next/server';
import { validateEnv, env } from '@/lib/env';

export async function GET() {
  const validation = validateEnv();
  return NextResponse.json({
    supabase: {
      url: env.supabaseUrl ? `${env.supabaseUrl.substring(0, 30)}...` : 'NOT SET',
      configured: validation.isConfigured,
      missing: validation.missing
    },
    socketUrl: env.socketUrl,
    adminEmail: env.adminEmail,
    status: validation.valid ? 'ready' : 'needs setup'
  });
}
