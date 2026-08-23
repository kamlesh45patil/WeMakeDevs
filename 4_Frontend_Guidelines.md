# ScrapeGuard — Frontend Guidelines

## Pages / Routes
- `/` — Dashboard: list of monitors, health badges, "Add Monitor" button
- `/monitors/new` — Form: URL input, field list input (tag-style multi-input), schedule selector
- `/monitors/[id]` — Detail view: current status, latest snapshot preview, full event timeline
- `/monitors/[id]/events/[eventId]` — Single event detail: raw diff JSON + AI summary + timestamp

## Design Principles
- Dark theme to match the hackathon site's aesthetic (optional but thematically fitting) — black background, white text, one accent color (red or green) for status states.
- Status badges are the primary visual language: 🟢 healthy, 🟡 healed (recovered automatically), 🔴 broken (unhealed / needs attention).
- Timeline component: vertical list, newest event on top, color-coded left border matching status.
- Every event card shows: timestamp, event type, one-line AI summary, expandable raw diff.
- Keep it information-dense but scannable — judges skim demos fast.

## Key Components to Build
- `MonitorCard` — summary card for dashboard grid
- `AddMonitorForm` — controlled form, client component
- `EventTimeline` — server component, fetches events for a monitor
- `EventCard` — collapsible detail, shows AI summary + raw JSON diff
- `StatusBadge` — reusable colored badge component
- `HealButton` — manual "force heal" trigger for demo purposes (lets you trigger healing live without waiting for cron)

## UI Priorities for "Best UI" Track
- Judging card explicitly says: *"The project that looks and feels finished. Data is only useful once someone can read it."*
- Prioritize: clean empty states, loading skeletons while scrapes run, and a polished event timeline over adding more features.
- A finished-feeling 4-page app beats a half-styled 8-page app for this track.
