# ScrapeGuard — Backend / Database Schema (Supabase / Postgres)

```sql
-- Table: monitors
create table monitors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id),
  name text not null,
  url text not null,
  fields text[] not null,              -- e.g. {'product name','price','stock status'}
  collector_id text not null,          -- Bright Data Collector ID (c_*)
  schedule_hours int default 6,        -- how often to run
  status text default 'healthy',       -- healthy | healed | broken
  created_at timestamptz default now()
);

-- Table: snapshots
create table snapshots (
  id uuid primary key default gen_random_uuid(),
  monitor_id uuid references monitors(id) on delete cascade,
  raw_json jsonb not null,
  captured_at timestamptz default now()
);

-- Table: events
create table events (
  id uuid primary key default gen_random_uuid(),
  monitor_id uuid references monitors(id) on delete cascade,
  type text not null,                  -- value_change | structural_break | healed
  summary_text text,                   -- Claude-generated plain-English summary
  diff_json jsonb,                     -- structured before/after diff
  created_at timestamptz default now()
);

-- Indexes
create index idx_snapshots_monitor on snapshots(monitor_id, captured_at desc);
create index idx_events_monitor on events(monitor_id, created_at desc);
```

---

## API Routes (Next.js `/app/api/*`)

| Route | Method | Purpose |
|---|---|---|
| `/api/monitors` | POST | Create monitor → calls `bdata scraper create` → stores Collector ID |
| `/api/monitors` | GET | List all monitors with latest status |
| `/api/monitors/[id]/run` | POST | Manually trigger a scrape run (for demo) |
| `/api/monitors/[id]/heal` | POST | Manually trigger `bdata scraper heal` (for demo) |
| `/api/cron/run-all` | GET | Called by Vercel Cron — runs all active monitors on schedule |
| `/api/monitors/[id]/events` | GET | Fetch event timeline for a monitor |
