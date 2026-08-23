# ScrapeGuard — Implementation Plan (5-Day Sprint)

## Day 1 — Foundation
- Scaffold Next.js + Tailwind project
- Set up Supabase project, run schema migration
- Build `AddMonitorForm` + `/api/monitors` POST route
- Integrate `bdata scraper create` call (via CLI shell-out or Bright Data REST API)
- Confirm Collector ID gets stored correctly
- Set up your **mock/controlled target site** now (not Day 5) — a simple static page you host and can edit live, this is what makes your demo bulletproof

## Day 2 — Collection + Diff Engine
- Build `/api/monitors/[id]/run` route → calls `POST /dca/trigger`, stores snapshot
- Write diff engine: compare latest two snapshots per monitor
- Classify into `value_change` vs `structural_break`, write to `events` table
- Set up Vercel Cron hitting `/api/cron/run-all` on a schedule

## Day 3 — Self-Healing + AI Summaries
- On `structural_break` detection, auto-call `bdata scraper heal`
- Re-run and confirm recovery → log `healed` event
- Integrate Claude API: send before/after diff → get plain-English summary → store on event
- Add manual `HealButton` in UI for live demo control

## Day 4 — Dashboard UI
- Build `MonitorCard`, `StatusBadge`, `EventTimeline`, `EventCard`
- Wire up `/monitors/[id]` detail page with real data
- Polish dark theme styling
- (Stretch) Slack webhook notification on break/heal events

## Day 5 — Demo Prep + Submission
- Record demo video: add monitor → live-edit the mock site's HTML (rename a class/selector) → show scraper break detected → auto-heal fires → AI summary appears in dashboard
- Write README with setup instructions (env vars, Supabase schema, `bdata login` steps) so a judge can clone and reproduce
- Double-check `.env` is gitignored and no tokens appear in the repo or video
- Submit repository + demo video
