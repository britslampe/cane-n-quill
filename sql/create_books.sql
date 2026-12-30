create table public.books (
  id uuid primary key default gen_random_uuid(),
  gutenberg_id text,
  title text not null,
  author text not null,
  region text,
  language text,
  book_type text,
  is_drm_free boolean default true,
  cover_url text,
  r2_key text,
  added_at timestamptz default now()
);

alter table public.books enable row level security;

GRANT SELECT ON public.books TO authenticated;

create policy "Authenticated users can view catalog"
  on public.books for select
  using (true);
