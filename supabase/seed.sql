-- ============================================================================
-- ProFx Raja — Seed Data (Product Types, Products, Courses, Coupons, IST Slots)
-- ============================================================================

-- 1. Dynamic Product Types
insert into public.product_types (slug, name, delivery_kind, requires_tv_username, has_curriculum, sort_order) values
  ('video-courses', 'Video Courses', 'course', false, true, 1),
  ('trading-strategies', 'Trading Strategies', 'strategy_bundle', false, true, 2),
  ('indicators', 'Indicators', 'indicator_tv', true, false, 3),
  ('mentorship', 'Mentorship', 'mentorship', false, false, 4),
  ('bundles', 'Combo Bundles', 'bundle', true, true, 5)
on conflict (slug) do nothing;

-- 2. Products
insert into public.products (product_type_id, slug, title, subtitle, description, outcomes, includes, price_inr, compare_at_price_inr, badge, language, level, duration_label, is_featured)
select
  pt.id,
  'smc-ict-mastery-xauusd',
  'SMC & ICT Institutional Mastery (XAUUSD & Forex)',
  'HTF bias se LTF execution tak — complete Smart Money Concepts framework Indian traders ke liye.',
  'Learn how institutional liquidity, Order Blocks, Fair Value Gaps (FVG), CHoCH, and Inducement (IDM) work together on Gold (XAUUSD), EURUSD, and GBPUSD.',
  '["Build a top-down HTF to LTF bias every morning","Spot real Liquidity Sweeps & Inducement (IDM)","Execute high R:R CHoCH + Order Block entries during London & NY Killzones","Apply strict 0.5%-1% risk per trade rules"]'::jsonb,
  '["42 HD DRM-protected video lessons (Hindi + English)","Downloadable SMC Entry Checklist & Trading Journal PDF","Private Telegram Student Community access","Lifetime updates to new XAUUSD case studies"]'::jsonb,
  4999,
  8999,
  'Bestseller',
  'Hindi + English',
  'Beginner to Pro',
  '18+ Hours • 42 Lessons',
  true
from public.product_types pt where pt.slug = 'video-courses'
on conflict (slug) do nothing;

insert into public.products (product_type_id, slug, title, subtitle, description, outcomes, includes, price_inr, compare_at_price_inr, badge, language, level, duration_label, is_featured)
select
  pt.id,
  'gold-asian-sweep-strategy-bundle',
  'XAUUSD Asian Sweep & NY Reversal Playbook',
  'Rule-based Gold intraday strategy with backtest sheet + 6 walkthrough videos.',
  'A focused, rule-based intraday strategy built specifically for Gold (XAUUSD) during London and New York opens.',
  '["Identify Asian range high/low liquidity pools in 2 minutes","Wait for confirmed London/NY sweep + 5m shift before entering","Fixed invalidation rules so you never hold losing trades"]'::jsonb,
  '["Watermarked Strategy Playbook PDF (28 pages)","6 HD Strategy Walkthrough Videos","Notion / Excel Backtesting Template"]'::jsonb,
  1999,
  3499,
  'Quick Start',
  'Hindi + English',
  'Intermediate',
  '3.5 Hours • PDF + 6 Videos',
  true
from public.product_types pt where pt.slug = 'trading-strategies'
on conflict (slug) do nothing;

insert into public.products (product_type_id, slug, title, subtitle, description, outcomes, includes, price_inr, compare_at_price_inr, badge, language, level, duration_label, is_featured)
select
  pt.id,
  'profx-raja-liquidity-killzone-tv',
  'ProFx Raja Liquidity & Killzone Suite (TradingView)',
  'Auto-marks Asian/London/NY sessions in IST, PDH/PDL, FVG & IDM alerts.',
  'Invite-only TradingView script designed to save hours of manual chart marking.',
  '["Zero manual session box drawing — pre-configured for IST","Instant alerts when price sweeps PDH/PDL or taps an HTF FVG","Works on TradingView Free plan"]'::jsonb,
  '["Invite-only TradingView script access (activated within 2-6 hours)","Setup & Alert Configuration Video Guide","Free indicator updates during your plan validity"]'::jsonb,
  2499,
  4999,
  'Invite-Only',
  'English',
  'All Levels',
  '1 Year Access • TradingView',
  true
from public.product_types pt where pt.slug = 'indicators'
on conflict (slug) do nothing;

insert into public.products (product_type_id, slug, title, subtitle, description, outcomes, includes, price_inr, compare_at_price_inr, badge, language, level, duration_label, is_featured)
select
  pt.id,
  'profx-raja-1on1-mentorship',
  '1:1 Execution & Journal Audit Mentorship (4 Sessions)',
  'Personal chart review, trade journal audit & live Q&A on Google Meet (IST).',
  'Work directly with ProFx Raja over 4 private 1:1 sessions (45 mins each).',
  '["Complete audit of your trading journal","Live chart marking together on XAUUSD","Automated 24h and 1h email reminders + Google Meet link"]'::jsonb,
  '["4 x 45-minute 1:1 live video calls (bookable in IST)","Custom Trading Plan PDF","30 days priority Telegram DM check-ins"]'::jsonb,
  9999,
  14999,
  'Limited Slots',
  'Hindi + English',
  'Intermediate',
  '4 Sessions / Month • IST Slots',
  true
from public.product_types pt where pt.slug = 'mentorship'
on conflict (slug) do nothing;

insert into public.products (product_type_id, slug, title, subtitle, description, outcomes, includes, price_inr, compare_at_price_inr, badge, language, level, duration_label, is_featured)
select
  pt.id,
  'profx-complete-trader-bundle',
  'Complete ProFx Trader Bundle (Course + Strategy + TV Indicator)',
  'Save Rs 4,498 — Everything you need to learn, mark charts, and execute with discipline.',
  'Combines the full SMC & ICT Mastery Course, the XAUUSD Asian Sweep Playbook, and 1-year access to the TradingView Indicator.',
  '["Full SMC & ICT Mastery curriculum","XAUUSD Asian Sweep Strategy Playbook","1-Year TradingView Invite-Only Indicator access","Private Telegram Student Community invite"]'::jsonb,
  '["SMC & ICT Institutional Mastery Course","XAUUSD Asian Sweep & NY Reversal Playbook","ProFx Liquidity & Killzone Suite (TradingView)","Private Telegram Community Access"]'::jsonb,
  5999,
  10497,
  'Best Value • Save 43%',
  'Hindi + English',
  'Beginner to Pro',
  'Course + Playbook + 1Yr Indicator',
  true
from public.product_types pt where pt.slug = 'bundles'
on conflict (slug) do nothing;

-- 3. Bundle Items Mapping
insert into public.bundle_items (bundle_product_id, included_product_id)
select b.id, i.id
from public.products b, public.products i
where b.slug = 'profx-complete-trader-bundle'
  and i.slug in ('smc-ict-mastery-xauusd', 'gold-asian-sweep-strategy-bundle', 'profx-raja-liquidity-killzone-tv')
on conflict do nothing;

-- 4. Demo Coupons
insert into public.coupons (code, discount_type, discount_value, max_uses, is_active) values
  ('RAJA10', 'percent', 10, 500, true),
  ('LAUNCH500', 'fixed', 500, 200, true)
on conflict (code) do nothing;

-- 5. Default IST Mentorship Availability (Mon-Sat, 7 PM - 9 PM IST)
insert into public.mentorship_availability (day_of_week, start_time_ist, end_time_ist, slot_duration_mins) values
  (1, '19:00', '21:00', 45),
  (3, '19:00', '21:00', 45),
  (5, '19:00', '21:00', 45),
  (6, '11:00', '14:00', 45);

-- 6. Promote primary owner email to admin (if already signed up)
update public.profiles
set role = 'admin'
where lower(email) = 'shahanwajalam42@gmail.com';
