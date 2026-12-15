-- Run in Supabase SQL Editor. Then create your admin user (Auth > Users) and run the INSERT at the bottom.
create table admins(user_id uuid primary key references auth.users on delete cascade);
create function is_admin() returns boolean language sql security definer stable set search_path=public as $$ select exists(select 1 from admins where user_id=auth.uid()) $$;
create table settings(id int primary key default 1 check(id=1), app_name text default 'My Study Planner', logo_url text);
insert into settings default values;
create table exams(id uuid primary key default gen_random_uuid(), title text not null, subject text, exam_at timestamptz not null, duration_min int, location text, description text);
create table classes(id uuid primary key default gen_random_uuid(), subject text not null, day int not null check(day between 0 and 6), teacher text, start_time time, end_time time, room text, notes text);
create table routines(id uuid primary key default gen_random_uuid(), title text not null, subject text, start_time time, end_time time, priority text default 'medium', description text);
create table tasks(id uuid primary key default gen_random_uuid(), title text not null, subject text, deadline date, priority text default 'medium', done boolean default false);
create table notes(id uuid primary key default gen_random_uuid(), title text not null, kind text default 'note', body text, file_url text, created_at timestamptz default now());
do $$ declare t text; begin
 foreach t in array array['settings','exams','classes','routines','tasks','notes'] loop
  execute format('alter table %I enable row level security',t);
  execute format('create policy "read %1$s" on %1$I for select using (true)',t);
  execute format('create policy "admin write %1$s" on %1$I for all using (is_admin()) with check (is_admin())',t);
  execute format('alter publication supabase_realtime add table %I',t);
 end loop; end $$;
alter table admins enable row level security;
create policy "own admin row" on admins for select using (user_id=auth.uid());
insert into storage.buckets(id,name,public) values('assets','assets',true);
create policy "public read assets" on storage.objects for select using (bucket_id='assets');
create policy "admin write assets" on storage.objects for all using (bucket_id='assets' and is_admin()) with check (bucket_id='assets' and is_admin());
-- After creating your user in Auth > Users (disable public signups in Auth settings):
-- insert into admins(user_id) select id from auth.users where email='YOUR_EMAIL';
