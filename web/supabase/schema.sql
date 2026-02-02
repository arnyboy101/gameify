-- Gameify Database Schema for Supabase
-- Run this in the Supabase SQL Editor to set up your database

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Users table (extends Supabase auth.users)
create table if not exists public.users (
  id uuid references auth.users(id) on delete cascade primary key,
  email text not null unique,
  username text not null,
  date_of_birth date,
  gender text,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Teams table
create table if not exists public.teams (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  created_by uuid references public.users(id) on delete set null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Team members junction table
create table if not exists public.team_members (
  id uuid default uuid_generate_v4() primary key,
  team_id uuid references public.teams(id) on delete cascade not null,
  user_id uuid references public.users(id) on delete cascade not null,
  role text check (role in ('admin', 'player')) default 'player' not null,
  points integer default 0 not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(team_id, user_id)
);

-- Chores/Tasks table
create table if not exists public.chores (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  description text,
  points integer not null check (points > 0),
  due_date date not null,
  team_id uuid references public.teams(id) on delete cascade not null,
  created_by uuid references public.users(id) on delete set null,
  completed_by uuid references public.users(id) on delete set null,
  completed_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Rewards table
create table if not exists public.rewards (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  description text,
  points_cost integer not null check (points_cost > 0),
  team_id uuid references public.teams(id) on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Reward redemptions table
create table if not exists public.reward_redemptions (
  id uuid default uuid_generate_v4() primary key,
  reward_id uuid references public.rewards(id) on delete set null,
  user_id uuid references public.users(id) on delete cascade not null,
  team_id uuid references public.teams(id) on delete cascade not null,
  points_spent integer not null,
  redeemed_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create indexes for better query performance
create index if not exists idx_team_members_team_id on public.team_members(team_id);
create index if not exists idx_team_members_user_id on public.team_members(user_id);
create index if not exists idx_chores_team_id on public.chores(team_id);
create index if not exists idx_chores_completed_by on public.chores(completed_by);
create index if not exists idx_rewards_team_id on public.rewards(team_id);
create index if not exists idx_reward_redemptions_user_id on public.reward_redemptions(user_id);

-- Enable Row Level Security (RLS)
alter table public.users enable row level security;
alter table public.teams enable row level security;
alter table public.team_members enable row level security;
alter table public.chores enable row level security;
alter table public.rewards enable row level security;
alter table public.reward_redemptions enable row level security;

-- RLS Policies

-- Users: Users can read all users, but only update their own profile
create policy "Users can view all users" on public.users
  for select using (true);

create policy "Users can insert their own profile" on public.users
  for insert with check (auth.uid() = id);

create policy "Users can update their own profile" on public.users
  for update using (auth.uid() = id);

-- Teams: Users can view teams they're members of
create policy "Users can view teams they belong to" on public.teams
  for select using (
    exists (
      select 1 from public.team_members
      where team_members.team_id = teams.id
      and team_members.user_id = auth.uid()
    )
  );

create policy "Authenticated users can create teams" on public.teams
  for insert with check (auth.uid() = created_by);

create policy "Team admins can update teams" on public.teams
  for update using (
    exists (
      select 1 from public.team_members
      where team_members.team_id = teams.id
      and team_members.user_id = auth.uid()
      and team_members.role = 'admin'
    )
  );

create policy "Team admins can delete teams" on public.teams
  for delete using (
    exists (
      select 1 from public.team_members
      where team_members.team_id = teams.id
      and team_members.user_id = auth.uid()
      and team_members.role = 'admin'
    )
  );

-- Team members: Users can view members of teams they belong to
create policy "Users can view team members of their teams" on public.team_members
  for select using (
    exists (
      select 1 from public.team_members as tm
      where tm.team_id = team_members.team_id
      and tm.user_id = auth.uid()
    )
  );

create policy "Users can insert themselves as team members" on public.team_members
  for insert with check (auth.uid() = user_id);

create policy "Team admins can insert team members" on public.team_members
  for insert with check (
    exists (
      select 1 from public.team_members as tm
      where tm.team_id = team_members.team_id
      and tm.user_id = auth.uid()
      and tm.role = 'admin'
    )
  );

create policy "Users can update their own membership" on public.team_members
  for update using (auth.uid() = user_id);

create policy "Team admins can update team members" on public.team_members
  for update using (
    exists (
      select 1 from public.team_members as tm
      where tm.team_id = team_members.team_id
      and tm.user_id = auth.uid()
      and tm.role = 'admin'
    )
  );

create policy "Users can delete their own membership" on public.team_members
  for delete using (auth.uid() = user_id);

create policy "Team admins can delete team members" on public.team_members
  for delete using (
    exists (
      select 1 from public.team_members as tm
      where tm.team_id = team_members.team_id
      and tm.user_id = auth.uid()
      and tm.role = 'admin'
    )
  );

-- Chores: Team members can view and manage chores
create policy "Team members can view chores" on public.chores
  for select using (
    exists (
      select 1 from public.team_members
      where team_members.team_id = chores.team_id
      and team_members.user_id = auth.uid()
    )
  );

create policy "Team members can create chores" on public.chores
  for insert with check (
    exists (
      select 1 from public.team_members
      where team_members.team_id = chores.team_id
      and team_members.user_id = auth.uid()
    )
  );

create policy "Team members can update chores" on public.chores
  for update using (
    exists (
      select 1 from public.team_members
      where team_members.team_id = chores.team_id
      and team_members.user_id = auth.uid()
    )
  );

create policy "Team members can delete chores" on public.chores
  for delete using (
    exists (
      select 1 from public.team_members
      where team_members.team_id = chores.team_id
      and team_members.user_id = auth.uid()
    )
  );

-- Rewards: Team members can view rewards, admins can manage
create policy "Team members can view rewards" on public.rewards
  for select using (
    exists (
      select 1 from public.team_members
      where team_members.team_id = rewards.team_id
      and team_members.user_id = auth.uid()
    )
  );

create policy "Team admins can create rewards" on public.rewards
  for insert with check (
    exists (
      select 1 from public.team_members
      where team_members.team_id = rewards.team_id
      and team_members.user_id = auth.uid()
      and team_members.role = 'admin'
    )
  );

create policy "Team admins can update rewards" on public.rewards
  for update using (
    exists (
      select 1 from public.team_members
      where team_members.team_id = rewards.team_id
      and team_members.user_id = auth.uid()
      and team_members.role = 'admin'
    )
  );

create policy "Team admins can delete rewards" on public.rewards
  for delete using (
    exists (
      select 1 from public.team_members
      where team_members.team_id = rewards.team_id
      and team_members.user_id = auth.uid()
      and team_members.role = 'admin'
    )
  );

-- Reward redemptions
create policy "Users can view their own redemptions" on public.reward_redemptions
  for select using (auth.uid() = user_id);

create policy "Team members can create redemptions" on public.reward_redemptions
  for insert with check (
    auth.uid() = user_id
    and exists (
      select 1 from public.team_members
      where team_members.team_id = reward_redemptions.team_id
      and team_members.user_id = auth.uid()
    )
  );

-- Function to handle new user registration
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.users (id, email, username)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1))
  );
  return new;
end;
$$ language plpgsql security definer;

-- Trigger to automatically create user profile on signup
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Enable realtime for leaderboard updates
alter publication supabase_realtime add table public.team_members;
