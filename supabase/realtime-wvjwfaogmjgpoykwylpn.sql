-- ============================================
-- Project Over Chat - Realtime + RLS
-- Project: wvjwfaogmjgpoykwylpn
-- URL: https://wvjwfaogmjgpoykwylpn.supabase.co
-- Run in: https://app.supabase.com/project/wvjwfaogmjgpoykwylpn/sql/new
-- ============================================

-- 1. Enable Realtime for your project tables
-- This makes Supabase broadcast changes instantly to all clients
alter publication supabase_realtime add table "Room";
alter publication supabase_realtime add table "Message";
alter publication supabase_realtime add table "RoomMember";
alter publication supabase_realtime add table "User";

-- 2. Enable Row Level Security (RLS) - required for Supabase
alter table "Room" enable row level security;
alter table "Message" enable row level security;
alter table "RoomMember" enable row level security;
alter table "User" enable row level security;

-- 3. Drop existing policies if re-running (safe re-run)
drop policy if exists "Public rooms readable by all auth users" on "Room";
drop policy if exists "Private rooms insert only admin" on "Room";
drop policy if exists "Private rooms update/delete only admin" on "Room";
drop policy if exists "Messages readable by auth" on "Message";
drop policy if exists "Messages insert by auth" on "Message";
drop policy if exists "Messages delete admin or owner" on "Message";
drop policy if exists "RoomMember readable" on "RoomMember";
drop policy if exists "RoomMember insert" on "RoomMember";
drop policy if exists "RoomMember delete admin or self" on "RoomMember";
drop policy if exists "Users readable" on "User";
drop policy if exists "Users insert" on "User";

-- 4. Room Policies - Wired to wvjwfaogmjgpoykwylpn
-- Public rooms: anyone authenticated can read
create policy "Public rooms readable by all auth users"
on "Room" for select
to authenticated
using (true);

-- Private rooms: only johndmtn@gmail.com can create private rooms
create policy "Private rooms insert only admin"
on "Room" for insert
to authenticated
with check (
  (isPrivate = false) OR 
  (auth.jwt() ->> 'email' = 'johndmtn@gmail.com')
);

-- Private rooms: only admin can update/delete (admin control over private rooms)
create policy "Private rooms update/delete only admin"
on "Room" for all
to authenticated
using (
  (isPrivate = false) OR (auth.jwt() ->> 'email' = 'johndmtn@gmail.com')
)
with check (
  (isPrivate = false) OR (auth.jwt() ->> 'email' = 'johndmtn@gmail.com')
);

-- 5. Message Policies
create policy "Messages readable by auth"
on "Message" for select to authenticated using (true);

create policy "Messages insert by auth"
on "Message" for insert to authenticated with check (true);

-- Only admin or message owner can delete (admin has all rights)
create policy "Messages delete admin or owner"
on "Message" for delete to authenticated
using (
  auth.jwt() ->> 'email' = 'johndmtn@gmail.com' OR 
  auth.jwt() ->> 'email' = "userEmail"
);

-- 6. RoomMember Policies
create policy "RoomMember readable"
on "RoomMember" for select to authenticated using (true);

create policy "RoomMember insert"
on "RoomMember" for insert to authenticated with check (true);

create policy "RoomMember delete admin or self"
on "RoomMember" for delete to authenticated
using (
  auth.jwt() ->> 'email' = 'johndmtn@gmail.com' OR
  auth.jwt() ->> 'email' = "userEmail"
);

-- 7. User Policies
create policy "Users readable"
on "User" for select to authenticated using (true);

create policy "Users insert"
on "User" for insert to authenticated with check (true);

-- 8. Helper: Auto-create User profile on Supabase Auth signup
-- This ensures every email/password user gets a row in public.User
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public."User" (email)
  values (new.email)
  on conflict (email) do nothing;
  return new;
end;
$$ language plpgsql security definer;

-- Uncomment to enable auto-creation (run once):
-- drop trigger if exists on_auth_user_created on auth.users;
-- create trigger on_auth_user_created
--   after insert on auth.users
--   for each row execute procedure public.handle_new_user();

-- 9. Verify Realtime is enabled
-- Check: SELECT * FROM pg_publication_tables WHERE pubname = 'supabase_realtime';
-- Should show Room, Message, RoomMember, User for project wvjwfaogmjgpoykwylpn

-- 10. Seed initial rooms for your project
insert into "Room" (id, name, slug, description, "isPrivate", "accessCode", "createdByAdmin", "createdBy")
values 
  ('general', 'general', 'general', 'General discussion - open to all', false, null, false, 'johndmtn@gmail.com'),
  ('tech-talk', 'tech-talk', 'tech-talk', 'Tech discussions', false, null, false, 'johndmtn@gmail.com'),
  ('over-private', 'over-private', 'over-private', 'Private - Admin managed', true, 'OVER-2024', true, 'johndmtn@gmail.com'),
  ('admin-only', 'admin-only', 'admin-only', 'Admin only room', true, 'ADMIN-ONLY', true, 'johndmtn@gmail.com')
on conflict (id) do nothing;

-- Done! Your project wvjwfaogmjgpoykwylpn is ready for realtime chat.
-- Next: Enable Realtime in Dashboard > Database > Realtime (toggle for Room, Message, RoomMember)
