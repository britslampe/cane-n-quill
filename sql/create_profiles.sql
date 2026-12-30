create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  country text,
  card_id text,
  plan_tier text default 'free',
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;  -- ← this line

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id);

create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, country)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'country');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
