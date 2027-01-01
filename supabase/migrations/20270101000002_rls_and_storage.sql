-- Server-controlled administrator check via JWT app_metadata.role
-- app_metadata can only be modified by service-role / Supabase Dashboard,
-- never by end users.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin',
    false
  );
$$;

-- Enable RLS on all content and media tables
alter table public.media enable row level security;
alter table public.categories enable row level security;
alter table public.tags enable row level security;
alter table public.posts enable row level security;
alter table public.post_tags enable row level security;
alter table public.projects enable row level security;

-- ============================================================================
-- posts policies
-- ============================================================================
drop policy if exists "Public can read published posts" on public.posts;
create policy "Public can read published posts"
  on public.posts
  for select
  to anon, authenticated
  using (status = 'published');

drop policy if exists "Admins can manage all posts" on public.posts;
create policy "Admins can manage all posts"
  on public.posts
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- projects policies
-- ============================================================================
drop policy if exists "Public can read published projects" on public.projects;
create policy "Public can read published projects"
  on public.projects
  for select
  to anon, authenticated
  using (status in ('published', 'archived'));

drop policy if exists "Admins can manage all projects" on public.projects;
create policy "Admins can manage all projects"
  on public.projects
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- categories policies
-- ============================================================================
drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories"
  on public.categories
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can manage categories" on public.categories;
create policy "Admins can manage categories"
  on public.categories
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- tags policies
-- ============================================================================
drop policy if exists "Public can read tags" on public.tags;
create policy "Public can read tags"
  on public.tags
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can manage tags" on public.tags;
create policy "Admins can manage tags"
  on public.tags
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- post_tags policies
-- ============================================================================
drop policy if exists "Public can read tags of published posts" on public.post_tags;
create policy "Public can read tags of published posts"
  on public.post_tags
  for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.posts p
      where p.id = post_id
        and p.status = 'published'
    )
  );

drop policy if exists "Admins can manage post_tags" on public.post_tags;
create policy "Admins can manage post_tags"
  on public.post_tags
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- media policies
-- ============================================================================
drop policy if exists "Public can read media metadata" on public.media;
create policy "Public can read media metadata"
  on public.media
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can manage media metadata" on public.media;
create policy "Admins can manage media metadata"
  on public.media
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- ============================================================================
-- Supabase Storage bucket & object policies
-- ============================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'site-media',
  'site-media',
  true,
  10485760,
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/avif',
    'image/gif',
    'image/svg+xml'
  ]
)
on conflict (id) do nothing;

drop policy if exists "Public can read site-media objects" on storage.objects;
create policy "Public can read site-media objects"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'site-media');

drop policy if exists "Admins can upload site-media objects" on storage.objects;
create policy "Admins can upload site-media objects"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'site-media' and public.is_admin());

drop policy if exists "Admins can update site-media objects" on storage.objects;
create policy "Admins can update site-media objects"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'site-media' and public.is_admin())
  with check (bucket_id = 'site-media' and public.is_admin());

drop policy if exists "Admins can delete site-media objects" on storage.objects;
create policy "Admins can delete site-media objects"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'site-media' and public.is_admin());
