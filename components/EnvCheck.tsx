'use client';
import { useEffect, useState } from 'react';
import { isSupabaseConfigured, getSupabaseUrl } from '@/lib/supabase';

export default function EnvCheck() {
  const [configured, setConfigured] = useState<boolean | null>(null);

  useEffect(() => {
    setConfigured(isSupabaseConfigured());
  }, []);

  if (configured === null) return null;
  if (configured) return null;

  return (
    <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 mb-4">
      <div className="flex gap-3">
        <div className="text-amber-400">⚠️</div>
        <div className="flex-1">
          <div className="font-semibold text-amber-300 text-sm">Supabase not configured</div>
          <div className="text-xs text-amber-200/70 mt-1">
            Your frontend is wired to auto-use <code className="bg-black/30 px-1.5 py-0.5 rounded">NEXT_PUBLIC_SUPABASE_URL</code> from .env.local
          </div>
          <div className="mt-3 bg-black/40 rounded-lg p-3 text-[11px] font-mono text-white/60">
            <div># .env.local</div>
            <div>NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co</div>
            <div>NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key</div>
            <div>SUPABASE_SERVICE_ROLE_KEY=your-service-key</div>
            <div>DATABASE_URL=postgresql://...</div>
          </div>
          <div className="text-[11px] text-white/40 mt-2">
            Get these from https://app.supabase.com/project/_/settings/api — then restart npm run dev. Current: {getSupabaseUrl() || 'not set'}
          </div>
        </div>
      </div>
    </div>
  );
}
