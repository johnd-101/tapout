import { ADMIN_EMAIL } from './supabase';

export function requireAdmin(email: string) {
  if (email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
    throw new Error('FORBIDDEN: Only johndmtn@gmail.com has administrator rights');
  }
}
export { ADMIN_EMAIL };
