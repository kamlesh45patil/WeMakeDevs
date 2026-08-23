# ScrapeGuard — Tech Stack

| Layer | Choice | Notes |
|---|---|---|
| Frontend | **Next.js 14 (App Router)** + **Tailwind CSS** | Matches your existing stack; server components for dashboard data fetching |
| Backend/API routes | Next.js API routes (`/app/api/*`) | No separate backend service needed |
| Database | **Supabase (Postgres)** | Also handles auth if needed |
| Scraping engine | **Bright Data Scraper Studio** via `@brightdata/cli` / REST trigger (`POST /dca/trigger`) | Core hackathon requirement |
| LLM (change summarizer) | **Claude API** (Sonnet) | Generates plain-English diff/incident reports |
| Scheduling | **Vercel Cron** (or GitHub Actions cron as fallback) | Triggers scheduled scrape runs |
| Notifications (optional stretch) | Slack Incoming Webhook or Resend (email) | Optional if time allows |
| Deployment | Vercel | Fast, familiar, zero-config with Next.js |

---

## Environment Variables

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
BRIGHTDATA_API_TOKEN=
ANTHROPIC_API_KEY=
CRON_SECRET=              # to protect the cron endpoint from public calls
```

Keep this file out of your repo (`.gitignore`) and never show real values on screen while recording your demo video.
