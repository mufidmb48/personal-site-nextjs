create extension if not exists pgcrypto;

-- Shared trigger to keep updated_at current on row updates
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Media metadata table (actual binary files live in Supabase Storage)
create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  file_name text not null,
  file_path text not null unique,
  file_type text not null,
  file_size bigint not null check (file_size >= 0),
  alt_text text not null default '',
  created_at timestamptz not null default now()
);

-- Blog categories
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  created_at timestamptz not null default now()
);

-- Blog tags
create table if not exists public.tags (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  created_at timestamptz not null default now()
);

-- Blog posts (MDX source stored in content column)
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text not null default '',
  content text not null,
  cover_media_id uuid references public.media(id) on delete set null,
  category_id uuid references public.categories(id) on delete set null,
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Many-to-many join table between posts and tags
create table if not exists public.post_tags (
  post_id uuid not null references public.posts(id) on delete cascade,
  tag_id uuid not null references public.tags(id) on delete cascade,
  primary key (post_id, tag_id)
);

-- Portfolio projects (MDX source stored in content column)
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text not null default '',
  content text not null,
  cover_media_id uuid references public.media(id) on delete set null,
  technologies text[] not null default '{}',
  links jsonb not null default '[]'::jsonb,
  featured boolean not null default false,
  year text,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indexes for common public & CMS queries
create index if not exists idx_posts_status_published_at
  on public.posts (status, published_at desc);

create index if not exists idx_posts_category_id
  on public.posts (category_id);

create index if not exists idx_posts_cover_media_id
  on public.posts (cover_media_id);

create index if not exists idx_post_tags_tag_id
  on public.post_tags (tag_id);

create index if not exists idx_projects_status_updated_at
  on public.projects (status, updated_at desc);

create index if not exists idx_projects_featured_status
  on public.projects (featured, status);

create index if not exists idx_projects_cover_media_id
  on public.projects (cover_media_id);

-- Automatic updated_at triggers
drop trigger if exists trg_posts_set_updated_at on public.posts;
create trigger trg_posts_set_updated_at
  before update on public.posts
  for each row
  execute function public.set_updated_at();

drop trigger if exists trg_projects_set_updated_at on public.projects;
create trigger trg_projects_set_updated_at
  before update on public.projects
  for each row
  execute function public.set_updated_at();
