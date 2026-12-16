-- ============================================================================
-- ProFx Raja — Complete PostgreSQL / Supabase Schema + Row Level Security
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. PROFILES & DEVICE SESSIONS
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text not null unique,
  phone text not null default '',
  role text not null default 'student' check (role in ('student', 'admin')),
  is_banned boolean not null default false,
  ban_reason text,
  policy_accepted_at timestamptz,
  telegram_user_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  device_fingerprint text not null,
  device_label text not null default 'Unknown Device',
  ip_address text,
  user_agent text,
  geo_country text,
  geo_city text,
  last_active_at timestamptz not null default now(),
  is_revoked boolean not null default false,
  revoked_reason text,
  created_at timestamptz not null default now()
);

create index if not exists idx_user_sessions_user_active
  on public.user_sessions (user_id, is_revoked, last_active_at desc);

-- Helper function for RLS
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and is_banned = false
  );
$$;

-- Auto-create profile when a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.profiles (id, email, full_name, phone, role, policy_accepted_at)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'phone', ''),
    case
      when lower(coalesce(new.email, '')) = 'shahanwajalam42@gmail.com' then 'admin'
      else 'student'
    end,
    case
      when (new.raw_user_meta_data ->> 'policy_accepted_at') is not null
        then (new.raw_user_meta_data ->> 'policy_accepted_at')::timestamptz
      else null
    end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ----------------------------------------------------------------------------
-- 2. DYNAMIC PRODUCT TYPES, CATALOG & CURRICULUM
-- ----------------------------------------------------------------------------
create table if not exists public.product_types (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  delivery_kind text not null default 'custom'
    check (delivery_kind in ('course', 'strategy_bundle', 'indicator_tv', 'indicator_mt', 'mentorship', 'bundle', 'custom')),
  requires_tv_username boolean not null default false,
  has_curriculum boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  metadata_schema jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  product_type_id uuid not null references public.product_types(id) on delete restrict,
  slug text not null unique,
  title text not null,
  subtitle text not null default '',
  description text not null default '',
  outcomes jsonb not null default '[]'::jsonb,
  includes jsonb not null default '[]'::jsonb,
  price_inr integer not null check (price_inr >= 0),
  compare_at_price_inr integer check (compare_at_price_inr is null or compare_at_price_inr >= 0),
  badge text,
  language text not null default 'Hindi + English',
  level text not null default 'All Levels',
  duration_label text not null default '',
  thumbnail_url text,
  is_featured boolean not null default false,
  is_published boolean not null default true,
  telegram_channel_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bundle_items (
  bundle_product_id uuid not null references public.products(id) on delete cascade,
  included_product_id uuid not null references public.products(id) on delete cascade,
  primary key (bundle_product_id, included_product_id)
);

create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null unique references public.products(id) on delete cascade,
  total_duration_mins integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  sort_order integer not null default 0
);

create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules(id) on delete cascade,
  title text not null,
  description text not null default '',
  video_provider text not null default 'vdocipher' check (video_provider in ('vdocipher', 'bunny')),
  video_id text not null default '',
  duration_seconds integer not null default 0,
  is_free_preview boolean not null default false,
  resources jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0
);

-- ----------------------------------------------------------------------------
-- 3. COUPONS, ORDERS, WEBHOOKS & REFUNDS
-- ----------------------------------------------------------------------------
create table if not exists public.coupons (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  discount_type text not null check (discount_type in ('percent', 'fixed')),
  discount_value integer not null check (discount_value > 0),
  max_uses integer,
  used_count integer not null default 0,
  valid_from timestamptz not null default now(),
  valid_until timestamptz,
  applicable_product_ids uuid[],
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  user_id uuid not null references public.profiles(id) on delete restrict,
  product_id uuid not null references public.products(id) on delete restrict,
  coupon_id uuid references public.coupons(id) on delete set null,
  subtotal_inr integer not null,
  discount_inr integer not null default 0,
  gst_rate numeric(5,2) not null default 0,
  gst_inr integer not null default 0,
  total_inr integer not null,
  status text not null default 'created'
    check (status in ('created', 'pending', 'paid', 'failed', 'refunded')),
  tradingview_username text,
  policy_accepted_at timestamptz not null,
  policy_ip text,
  razorpay_order_id text unique,
  razorpay_payment_id text unique,
  invoice_number text unique,
  abandoned_email_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_user on public.orders (user_id, created_at desc);

create table if not exists public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  from_status text,
  to_status text not null,
  source text not null check (source in ('checkout', 'verify_api', 'webhook', 'admin')),
  note text,
  created_at timestamptz not null default now()
);

create table if not exists public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  event_id text not null,
  event_type text not null,
  payload jsonb not null,
  processed_at timestamptz not null default now(),
  unique (provider, event_id)
);

create table if not exists public.refunds (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete restrict,
  razorpay_refund_id text unique,
  amount_inr integer not null,
  reason text,
  status text not null default 'processed',
  processed_by uuid references public.profiles(id),
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 4. ENTITLEMENTS, LEARNING PROGRESS & DELIVERY
-- ----------------------------------------------------------------------------
create table if not exists public.user_entitlements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  order_id uuid references public.orders(id) on delete set null,
  status text not null default 'active' check (status in ('active', 'revoked', 'expired')),
  granted_at timestamptz not null default now(),
  expires_at timestamptz,
  granted_by uuid references public.profiles(id),
  unique (user_id, product_id)
);

create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  last_position_seconds integer not null default 0,
  completed boolean not null default false,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);

create table if not exists public.lesson_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  content text not null default '',
  updated_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  certificate_code text not null unique,
  issued_at timestamptz not null default now(),
  unique (user_id, course_id)
);

create table if not exists public.indicator_access_requests (
  id uuid primary key default gen_random_uuid(),
  entitlement_id uuid references public.user_entitlements(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  tradingview_username text not null,
  plan_duration text not null default 'yearly' check (plan_duration in ('monthly', 'yearly', 'lifetime')),
  status text not null default 'pending' check (status in ('pending', 'granted', 'revoked', 'expired')),
  expires_at timestamptz,
  granted_by uuid references public.profiles(id),
  granted_at timestamptz,
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.mt_license_keys (
  id uuid primary key default gen_random_uuid(),
  entitlement_id uuid references public.user_entitlements(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  license_key text not null unique,
  file_storage_path text not null default '',
  download_count integer not null default 0,
  max_downloads integer not null default 5,
  created_at timestamptz not null default now()
);

create table if not exists public.telegram_invites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  order_id uuid references public.orders(id) on delete set null,
  channel_id text not null,
  invite_link text not null,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 5. MENTORSHIP
-- ----------------------------------------------------------------------------
create table if not exists public.mentorship_availability (
  id uuid primary key default gen_random_uuid(),
  day_of_week integer check (day_of_week between 0 and 6),
  specific_date date,
  start_time_ist time not null,
  end_time_ist time not null,
  slot_duration_mins integer not null default 45,
  is_active boolean not null default true
);

create table if not exists public.mentorship_bookings (
  id uuid primary key default gen_random_uuid(),
  entitlement_id uuid references public.user_entitlements(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  scheduled_start_utc timestamptz not null,
  scheduled_end_utc timestamptz not null,
  status text not null default 'confirmed' check (status in ('confirmed', 'rescheduled', 'cancelled', 'completed')),
  meeting_url text,
  reschedule_count integer not null default 0,
  reminder_24h_sent boolean not null default false,
  reminder_1h_sent boolean not null default false,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 6. SECURITY AUDIT, CONTENT, SUPPORT & SETTINGS
-- ----------------------------------------------------------------------------
create table if not exists public.security_audit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  event_type text not null,
  resource_id text,
  ip_address text,
  device_fingerprint text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  author_name text not null,
  location text not null default '',
  role text not null default '',
  quote text not null,
  course_label text not null default '',
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  sort_order integer not null default 0,
  is_published boolean not null default true
);

create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  content text not null default '',
  category text not null default 'SMC',
  read_time text not null default '5 min read',
  is_published boolean not null default true,
  published_at timestamptz not null default now()
);

create table if not exists public.lead_magnets (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  format_label text not null default 'PDF',
  storage_path text not null default '',
  is_active boolean not null default true
);

create table if not exists public.lead_captures (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  created_at timestamptz not null default now()
);

create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subject text not null,
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ticket_messages (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.support_tickets(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  message text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

insert into public.site_settings (key, value) values
  ('billing', '{"gst_rate": 0, "currency": "INR", "gstin": null}'::jsonb),
  ('socials', '{"youtube": "https://www.youtube.com/@Profx_Raja", "youtube_subs": "500+", "telegram": "https://t.me/Profx_Raja", "instagram": "https://instagram.com/profx_raja"}'::jsonb)
on conflict (key) do nothing;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) ON EVERY TABLE
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.user_sessions enable row level security;
alter table public.product_types enable row level security;
alter table public.products enable row level security;
alter table public.bundle_items enable row level security;
alter table public.courses enable row level security;
alter table public.modules enable row level security;
alter table public.lessons enable row level security;
alter table public.coupons enable row level security;
alter table public.orders enable row level security;
alter table public.order_status_history enable row level security;
alter table public.webhook_events enable row level security;
alter table public.refunds enable row level security;
alter table public.user_entitlements enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.lesson_notes enable row level security;
alter table public.certificates enable row level security;
alter table public.indicator_access_requests enable row level security;
alter table public.mt_license_keys enable row level security;
alter table public.telegram_invites enable row level security;
alter table public.mentorship_availability enable row level security;
alter table public.mentorship_bookings enable row level security;
alter table public.security_audit_logs enable row level security;
alter table public.testimonials enable row level security;
alter table public.faqs enable row level security;
alter table public.blog_posts enable row level security;
alter table public.lead_magnets enable row level security;
alter table public.lead_captures enable row level security;
alter table public.support_tickets enable row level security;
alter table public.ticket_messages enable row level security;
alter table public.site_settings enable row level security;

-- Profiles
create policy "Users view own profile" on public.profiles for select using (auth.uid() = id or public.is_admin());
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "Admins manage profiles" on public.profiles for all using (public.is_admin());

-- Sessions
create policy "Users view own sessions" on public.user_sessions for select using (auth.uid() = user_id or public.is_admin());
create policy "Admins manage sessions" on public.user_sessions for all using (public.is_admin());

-- Public Catalog
create policy "Public read active product types" on public.product_types for select using (is_active = true or public.is_admin());
create policy "Admins manage product types" on public.product_types for all using (public.is_admin());

create policy "Public read published products" on public.products for select using (is_published = true or public.is_admin());
create policy "Admins manage products" on public.products for all using (public.is_admin());

create policy "Public read bundle items" on public.bundle_items for select using (true);
create policy "Admins manage bundle items" on public.bundle_items for all using (public.is_admin());

create policy "Public read courses" on public.courses for select using (true);
create policy "Admins manage courses" on public.courses for all using (public.is_admin());

create policy "Public read modules" on public.modules for select using (true);
create policy "Admins manage modules" on public.modules for all using (public.is_admin());

-- Lessons: metadata readable, but video_id protected in API routes; free previews readable
create policy "Read lessons" on public.lessons for select using (true);
create policy "Admins manage lessons" on public.lessons for all using (public.is_admin());

-- Orders & Entitlements
create policy "Users view own orders" on public.orders for select using (auth.uid() = user_id or public.is_admin());
create policy "Admins manage orders" on public.orders for all using (public.is_admin());

create policy "Users view own order history" on public.order_status_history for select
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()) or public.is_admin());

create policy "Admins view webhooks" on public.webhook_events for select using (public.is_admin());
create policy "Users view own refunds" on public.refunds for select
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()) or public.is_admin());

create policy "Users view own entitlements" on public.user_entitlements for select using (auth.uid() = user_id or public.is_admin());
create policy "Admins manage entitlements" on public.user_entitlements for all using (public.is_admin());

create policy "Users manage own progress" on public.lesson_progress for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own notes" on public.lesson_notes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users view own certificates" on public.certificates for select using (auth.uid() = user_id or public.is_admin());

create policy "Users view own indicator requests" on public.indicator_access_requests for select using (auth.uid() = user_id or public.is_admin());
create policy "Admins manage indicator requests" on public.indicator_access_requests for all using (public.is_admin());

create policy "Users view own mt keys" on public.mt_license_keys for select using (auth.uid() = user_id or public.is_admin());
create policy "Users view own telegram invites" on public.telegram_invites for select using (auth.uid() = user_id or public.is_admin());

-- Mentorship
create policy "Public read mentorship availability" on public.mentorship_availability for select using (is_active = true or public.is_admin());
create policy "Admins manage mentorship availability" on public.mentorship_availability for all using (public.is_admin());
create policy "Users manage own mentorship bookings" on public.mentorship_bookings for all using (auth.uid() = user_id or public.is_admin());

-- Audit & Content
create policy "Admins view audit logs" on public.security_audit_logs for select using (public.is_admin());
create policy "Public read testimonials" on public.testimonials for select using (is_published = true or public.is_admin());
create policy "Public read faqs" on public.faqs for select using (is_published = true or public.is_admin());
create policy "Public read blog posts" on public.blog_posts for select using (is_published = true or public.is_admin());
create policy "Public read lead magnets" on public.lead_magnets for select using (is_active = true or public.is_admin());
create policy "Anyone can submit lead capture" on public.lead_captures for insert with check (true);
create policy "Admins view lead captures" on public.lead_captures for select using (public.is_admin());

create policy "Users manage own tickets" on public.support_tickets for all using (auth.uid() = user_id or public.is_admin());
create policy "Users view own ticket messages" on public.ticket_messages for all
  using (exists (select 1 from public.support_tickets t where t.id = ticket_id and t.user_id = auth.uid()) or public.is_admin());

create policy "Public read site settings" on public.site_settings for select using (true);
create policy "Admins manage site settings" on public.site_settings for all using (public.is_admin());
