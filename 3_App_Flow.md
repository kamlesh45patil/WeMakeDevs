# ScrapeGuard — App Flow

```
1. USER adds a monitor
   → enters URL + plain-English fields to track (e.g. "product name, price, stock status")
   → backend calls `bdata scraper create <url> "<fields>"`
   → stores returned Collector ID against the monitor row in Supabase

2. SCHEDULED RUN (cron, every N hours)
   → for each active monitor, backend calls `POST /dca/trigger` with its Collector ID
   → response JSON stored as a new snapshot row

3. DIFF ENGINE
   → compares new snapshot to the previous snapshot for that monitor
   → classifies result:
        a) no material change → no event logged
        b) tracked field values changed → log "value_change" event
        c) one or more fields empty/missing where previously populated → log "structural_break" event

4. AUTO-HEAL (only on structural_break)
   → backend calls `bdata scraper heal <collector_id> "<field> returned empty"`
   → re-runs the scraper against the same URL to confirm recovery
   → stores a "healed" event with the before/after selector or JSON diff

5. AI SUMMARY (Claude API)
   → for value_change and healed events, backend sends before/after JSON (or diff) to Claude
   → Claude returns a short plain-English incident/change summary
   → summary stored on the event row

6. DASHBOARD
   → user sees a list of monitors with a health badge (🟢 healthy / 🟡 healed / 🔴 broken)
   → clicking a monitor shows a timeline of events, each with its AI-generated summary
   → optional: Slack/email notification fires on structural_break or healed events
```

---

## Demo-Ready Loop (what to show live for judges)

1. Add a monitor pointing at your own mock/controlled target page
2. Live-edit the mock page's HTML (rename a selector/class)
3. Trigger a run (manually via `HealButton`, or wait for cron)
4. Show the structural_break event appear
5. Show `bdata scraper heal` fire automatically
6. Show the AI-generated summary explain exactly what changed and how it was fixed
7. Confirm data keeps flowing on the next run — same Collector ID, nothing downstream broke
