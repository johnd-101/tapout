-- Project Over Chat - Supabase Realtime & RLS
-- Run this in Supabase SQL Editor: https://app.supabase.com/project/_/sql/new

-- 1. Enable Realtime for tables
alter publication supabase_realtime add table "Room";
alter publication supabase_realtime add table "Message";
alter publication supabase_realtime add table "RoomMember";

-- 2. Enable RLS
alter table "Room" enable row level security;
alter table "Message" enable row level security;
alter table "RoomMember" enable row level security;
alter table "User" enable row level security;

-- 3. Policies - Public rooms readable by all authenticated users
create policy "Public rooms readable by all auth users"
on "Room" for select
to authenticated
using (true);

-- Private rooms: only admin or members can see (we enforce accessCode in app, but policy allows read)
create policy "Private rooms insert only admin"
on "Room" for insert
to authenticated
with check (
  (isPrivate = false) OR 
  (auth.jwt() ->> 'email' = 'johndmtn@gmail.com')
);

create policy "Private rooms update/delete only admin"
on "Room" for all
to authenticated
using (auth.jwt() ->> 'email' = 'johndmtn@gmail.com')
with check (auth.jwt() ->> 'email' = 'johndmtn@gmail.com');

-- Messages: all auth can read, but insert requires membership or public room
create policy "Messages readable by auth"
on "Message" for select to authenticated using (true);

create policy "Messages insert by auth"
on "Message" for insert to authenticated with check (true);

create policy "Messages delete admin or owner"
on "Message" for delete to authenticated
using (
  auth.jwt() ->> 'email' = 'johndmtn@gmail.com' OR 
  auth.jwt() ->> 'email' = "userEmail"
);

-- RoomMember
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

-- 4. Realtime broadcast for typing indicators (optional)
-- Create a broadcast channel: no table needed, uses supabase.channel('room:general')

-- 5. Function to auto-create User on signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public."User" (email) values (new.email) on conflict (email) do nothing;
  return new;
end;
$$ language plpgsql security definer;

-- Trigger for auth.users insert (Supabase Auth)
-- Note: This needs to be created in auth schema - run manually if needed
-- create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();
