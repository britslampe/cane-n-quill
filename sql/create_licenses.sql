create table public.licenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade,
  book_id uuid references public.books on delete cascade,
  downloaded_at timestamptz default now(),
  expires_at timestamptz  -- null = permanent (free), set = DRM loan (paid)
);

alter table public.licenses enable row level security;

GRANT SELECT, INSERT, DELETE ON public.licenses TO authenticated;

create policy "Users can view own licenses"
  on public.licenses for select
  using (auth.uid() = user_id);

create policy "Users can insert own licenses"
  on public.licenses for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own licenses"
  on public.licenses for delete
  using (auth.uid() = user_id);

alter table public.licenses
  add constraint unique_user_book unique (user_id, book_id);   

GRANT UPDATE ON public.licenses TO authenticated;
