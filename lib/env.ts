// Centralized env validation - auto-wires to your Supabase project
export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
  serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  databaseUrl: process.env.DATABASE_URL || '',
  directUrl: process.env.DIRECT_URL || '',
  adminEmail: process.env.ADMIN_EMAIL || 'johndmtn@gmail.com',
  adminKey: process.env.ADMIN_KEY || 'OVER-ADMIN-2024',
  socketUrl: process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:4000',
  appUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
};

export function validateEnv() {
  const missing: string[] = [];
  if (!env.supabaseUrl || env.supabaseUrl.includes('your-project')) missing.push('NEXT_PUBLIC_SUPABASE_URL');
  if (!env.supabaseAnonKey || env.supabaseAnonKey.includes('your-anon')) missing.push('NEXT_PUBLIC_SUPABASE_ANON_KEY');
  if (!env.serviceRoleKey || env.serviceRoleKey.includes('your-service')) missing.push('SUPABASE_SERVICE_ROLE_KEY');
  if (!env.databaseUrl || env.databaseUrl.includes('your-project')) missing.push('DATABASE_URL');
  
  return {
    valid: missing.length === 0,
    missing,
    isConfigured: missing.length === 0
  };
}
