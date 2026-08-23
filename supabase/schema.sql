-- ==============================================================================
-- ScrapeGuard — Database Schema for Supabase (PostgreSQL)
-- Product Requirements Document (PRD) for Into the Scrape-Verse Hackathon
-- ==============================================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Table: monitors
create table if not exists monitors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  name text not null,
  url text not null,
  fields text[] not null,                      -- e.g. {'product name', 'price', 'stock status'}
  collector_id text not null,                  -- Bright Data Collector ID (c_*)
  schedule_hours int default 6,                -- how often to run
  status text default 'healthy',               -- healthy | healed | broken | scraping
  target_type text default 'ecommerce',
  last_run timestamptz,
  created_at timestamptz default now()
);

-- 2. Table: snapshots
create table if not exists snapshots (
  id uuid primary key default gen_random_uuid(),
  monitor_id uuid references monitors(id) on delete cascade,
  raw_json jsonb not null,
  execution_time_ms int default 450,
  captured_at timestamptz default now()
);

-- 3. Table: events
create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  monitor_id uuid references monitors(id) on delete cascade,
  type text not null,                          -- value_change | structural_break | healed | initial_run
  summary_text text,                           -- Claude-generated plain-English summary
  diff_json jsonb,                             -- structured before/after diff
  created_at timestamptz default now()
);

-- Indexes for lightning fast queries
create index if not exists idx_snapshots_monitor on snapshots(monitor_id, captured_at desc);
create index if not exists idx_events_monitor on events(monitor_id, created_at desc);
create index if not exists idx_monitors_status on monitors(status);

-- Initial seed data for instant testing
insert into monitors (id, name, url, fields, collector_id, schedule_hours, status, created_at)
values 
  (
    '00000000-0000-0000-0000-000000000001',
    'TechGear Pro - Ergonomic Mouse V2',
    'https://scrapeguard-demo.internal/store/products/mouse-v2',
    array['product_name', 'price', 'original_price', 'stock_status', 'seller_rating', 'specifications'],
    'c_bd_9921_tgp',
    6,
    'healed',
    now() - interval '2 days'
  ),
  (
    '00000000-0000-0000-0000-000000000002',
    'Apex Cloud - Enterprise Tier Pricing',
    'https://apexcloud.internal/pricing',
    array['tier_name', 'monthly_price', 'api_rate_limit', 'storage_gb', 'sla_guarantee'],
    'c_bd_4412_apx',
    12,
    'healthy',
    now() - interval '5 days'
  ),
  (
    '00000000-0000-0000-0000-000000000003',
    'CyberVault Hardware Key 5-Pack',
    'https://cybervault.internal/products/key-5pack',
    array['item_name', 'unit_price', 'availability', 'shipping_estimate'],
    'c_bd_1048_cbv',
    3,
    'healthy',
    now() - interval '1 day'
  );
