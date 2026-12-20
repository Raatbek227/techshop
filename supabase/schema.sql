-- =====================================================================
-- TechShop — маалымат базасынын схемасы
-- Supabase → SQL Editor'го толугу менен көчүрүп, Run басыңыз.
-- =====================================================================


-- ---------- Администраторлор ----------
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------- Жөндөөлөр (дүкөндүн аты, телефон, тексттер) ----------
create table if not exists public.settings (
  id int primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- ---------- Категориялар ----------
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_ru text not null,
  name_ky text,
  name_en text,
  icon text not null default 'smartphone',
  sort int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- Филиалдар / дүкөндөр (картада көрсөтүлөт) ----------
create table if not exists public.branches (
  id uuid primary key default gen_random_uuid(),
  name_ru text not null,
  name_ky text,
  name_en text,
  address_ru text not null,
  address_ky text,
  address_en text,
  phone text,
  hours text,
  lat double precision,
  lng double precision,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- Товарлар ----------
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  category_id uuid references public.categories (id) on delete set null,
  name_ru text not null,
  name_ky text,
  name_en text,
  description_ru text,
  description_ky text,
  description_en text,
  price numeric(12, 2) not null default 0 check (price >= 0),
  old_price numeric(12, 2) check (old_price is null or old_price >= 0),
  in_stock boolean not null default true,
  is_featured boolean not null default false,
  is_new boolean not null default false,
  images text[] not null default '{}',
  documents jsonb not null default '[]'::jsonb,   -- [{ "name": "...", "url": "..." }]
  specs jsonb not null default '[]'::jsonb,       -- [{ "label": "...", "value": "..." }]
  branch_ids uuid[] not null default '{}',
  published boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_category_idx on public.products (category_id);
create index if not exists products_published_idx on public.products (published, is_featured);

-- ---------- Жаңылыктар / акциялар / жаңыртуулар ----------
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  type text not null default 'news' check (type in ('news', 'promo', 'update')),
  title_ru text not null,
  title_ky text,
  title_en text,
  body_ru text,
  body_ky text,
  body_en text,
  cover text,
  published boolean not null default true,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- ---------- Заявкалар ----------
create table if not exists public.requests (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 100),
  phone text not null check (char_length(phone) between 5 and 30),
  message text check (message is null or char_length(message) <= 2000),
  product_id uuid references public.products (id) on delete set null,
  status text not null default 'new' check (status in ('new', 'in_progress', 'done', 'cancelled')),
  created_at timestamptz not null default now()
);

-- ---------- Чат ----------
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  visitor_id uuid not null default auth.uid(),
  visitor_name text check (visitor_name is null or char_length(visitor_name) <= 100),
  visitor_phone text check (visitor_phone is null or char_length(visitor_phone) <= 30),
  product_id uuid references public.products (id) on delete set null,
  last_message text,
  last_message_at timestamptz not null default now(),
  unread_admin int not null default 0,
  unread_visitor int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists conversations_visitor_idx on public.conversations (visitor_id);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender text not null check (sender in ('visitor', 'admin')),
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index if not exists messages_conversation_idx on public.messages (conversation_id, created_at);

-- Жаңы билдирүү келгенде сүйлөшүүнү жаңыртат
create or replace function public.on_message_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.conversations
  set last_message = left(new.body, 200),
      last_message_at = new.created_at,
      unread_admin = case when new.sender = 'visitor' then unread_admin + 1 else unread_admin end,
      unread_visitor = case when new.sender = 'admin' then unread_visitor + 1 else unread_visitor end
  where id = new.conversation_id;
  return new;
end;
$$;

drop trigger if exists messages_after_insert on public.messages;
create trigger messages_after_insert
after insert on public.messages
for each row execute function public.on_message_insert();

-- Товар өзгөргөндө updated_at жаңырат
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products
for each row execute function public.touch_updated_at();

-- =====================================================================
-- Коопсуздук (Row Level Security)
-- =====================================================================

alter table public.admins enable row level security;
alter table public.settings enable row level security;
alter table public.categories enable row level security;
alter table public.branches enable row level security;
alter table public.products enable row level security;
alter table public.posts enable row level security;
alter table public.requests enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;

-- admins: админ өзүн гана көрөт
drop policy if exists "admins self read" on public.admins;
create policy "admins self read" on public.admins for select using (user_id = auth.uid());

-- Баарына ачык окуу, админ гана жазат
drop policy if exists "settings read" on public.settings;
create policy "settings read" on public.settings for select using (true);
drop policy if exists "settings write" on public.settings;
create policy "settings write" on public.settings for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "categories read" on public.categories;
create policy "categories read" on public.categories for select using (true);
drop policy if exists "categories write" on public.categories;
create policy "categories write" on public.categories for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "branches read" on public.branches;
create policy "branches read" on public.branches for select using (true);
drop policy if exists "branches write" on public.branches;
create policy "branches write" on public.branches for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "products read" on public.products;
create policy "products read" on public.products for select using (published or public.is_admin());
drop policy if exists "products write" on public.products;
create policy "products write" on public.products for all using (public.is_admin()) with check (public.is_admin());

drop policy if exists "posts read" on public.posts;
create policy "posts read" on public.posts for select using (published or public.is_admin());
drop policy if exists "posts write" on public.posts;
create policy "posts write" on public.posts for all using (public.is_admin()) with check (public.is_admin());

-- requests: каалаган адам жөнөтө алат, админ гана көрөт
drop policy if exists "requests insert" on public.requests;
create policy "requests insert" on public.requests for insert to anon, authenticated with check (status = 'new');
drop policy if exists "requests admin" on public.requests;
create policy "requests admin" on public.requests for all using (public.is_admin()) with check (public.is_admin());

-- conversations: конок өз сүйлөшүүсүн гана көрөт
drop policy if exists "conversations visitor read" on public.conversations;
create policy "conversations visitor read" on public.conversations for select
  using (visitor_id = auth.uid() or public.is_admin());
drop policy if exists "conversations visitor insert" on public.conversations;
create policy "conversations visitor insert" on public.conversations for insert to authenticated
  with check (visitor_id = auth.uid() and unread_admin = 0 and unread_visitor = 0);
drop policy if exists "conversations admin update" on public.conversations;
create policy "conversations admin update" on public.conversations for update
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "conversations admin delete" on public.conversations;
create policy "conversations admin delete" on public.conversations for delete using (public.is_admin());

-- Конок өз сүйлөшүүсүндөгү окулбаган билдирүүлөрдү нөлгө түшүрө алат
create or replace function public.mark_conversation_read(conv uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.conversations
  set unread_visitor = case when visitor_id = auth.uid() then 0 else unread_visitor end,
      unread_admin = case when public.is_admin() then 0 else unread_admin end
  where id = conv and (visitor_id = auth.uid() or public.is_admin());
$$;

-- messages
drop policy if exists "messages read" on public.messages;
create policy "messages read" on public.messages for select using (
  public.is_admin()
  or exists (select 1 from public.conversations c where c.id = conversation_id and c.visitor_id = auth.uid())
);
drop policy if exists "messages visitor insert" on public.messages;
create policy "messages visitor insert" on public.messages for insert to authenticated with check (
  sender = 'visitor'
  and exists (select 1 from public.conversations c where c.id = conversation_id and c.visitor_id = auth.uid())
);
drop policy if exists "messages admin insert" on public.messages;
create policy "messages admin insert" on public.messages for insert with check (sender = 'admin' and public.is_admin());
drop policy if exists "messages admin delete" on public.messages;
create policy "messages admin delete" on public.messages for delete using (public.is_admin());

-- =====================================================================
-- Уруксаттар (GRANT). Жаңы Supabase долбоорлорунда SQL менен түзүлгөн
-- таблицаларга уруксат автоматтык берилбейт. Коопсуздукту RLS эрежелери камсыздайт.
-- =====================================================================
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;
grant execute on all functions in schema public to anon, authenticated;
alter default privileges in schema public grant select, insert, update, delete on tables to anon, authenticated;
alter default privileges in schema public grant usage, select on sequences to anon, authenticated;
alter default privileges in schema public grant execute on functions to anon, authenticated;

-- =====================================================================
-- Realtime (чат түз эфирде иштеши үчүн)
-- =====================================================================
do $$
begin
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'messages') then
    alter publication supabase_realtime add table public.messages;
  end if;
  if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'conversations') then
    alter publication supabase_realtime add table public.conversations;
  end if;
end $$;

-- =====================================================================
-- Storage: сүрөттөр жана файлдар үчүн "media" bucket
-- =====================================================================
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

drop policy if exists "media public read" on storage.objects;
create policy "media public read" on storage.objects for select using (bucket_id = 'media');
drop policy if exists "media admin insert" on storage.objects;
create policy "media admin insert" on storage.objects for insert with check (bucket_id = 'media' and public.is_admin());
drop policy if exists "media admin update" on storage.objects;
create policy "media admin update" on storage.objects for update using (bucket_id = 'media' and public.is_admin());
drop policy if exists "media admin delete" on storage.objects;
create policy "media admin delete" on storage.objects for delete using (bucket_id = 'media' and public.is_admin());
