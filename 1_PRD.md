# ScrapeGuard — Self-Healing Web Data Monitor
### Product Requirements Document (PRD) for Into the Scrape-Verse Hackathon (Bright Data / WeMakeDevs)

---

## 1. Problem Statement

Web scrapers break silently. A business monitoring competitor prices, stock, or content sets up a scraper once — then a week later the target site renames a CSS class, and the scraper keeps "running" while quietly returning empty or garbage data. Nobody notices until a decision was made on stale data.

**ScrapeGuard** solves this by turning scraping into a monitored, self-healing, and *explainable* system: it watches sites on a schedule, detects when extraction breaks, automatically repairs itself using Bright Data's Scraper Studio, and — its key differentiator — generates a plain-English incident report explaining exactly what changed on the site and how the scraper adapted.

---

## 2. Goals

1. Let a user register a URL + fields to track in under a minute.
2. Run scheduled scrapes and store historical snapshots.
3. Detect two kinds of events: **value changes** (e.g. price dropped) and **structural breaks** (extraction returns empty/malformed data).
4. Auto-trigger `bdata scraper heal` on structural breaks, without human intervention.
5. Use an LLM (Claude API) to generate a human-readable "what changed and how we fixed it" summary for every heal event.
6. Present all of this in a clean dashboard with a visual timeline per monitored site.
7. Demonstrate the full break → heal → explain loop live, on a controlled target, for the demo video.

## 3. Non-Goals

- No multi-tenant billing/auth complexity beyond basic Supabase auth (single-user demo is fine).
- No scraping of login-walled, paywalled, or personal data — public pages only (hard hackathon rule).
- No support for JS-heavy sites requiring custom browser automation outside what Bright Data provides.
- No mobile app — web dashboard only.

---

## 4. Judging Criteria Alignment (for README + demo narration)

| Criterion | How ScrapeGuard addresses it |
|---|---|
| Potential impact | Real B2B monitoring use case — competitor pricing, stock, content compliance |
| Creativity/innovation | AI-generated plain-English incident reports on top of the heal loop — not just "it healed," but "here's exactly what changed and why" |
| Technical excellence | Full automated pipeline: scrape → diff → heal → summarize → notify |
| Use of Scraper Studio | Create, scheduled trigger, and heal are the backbone of the entire product |
| Reliability/self-healing | This is the core product, demoed live with a controlled break |
| Presentation | Dashboard timeline + narrated live break/heal demo video |

---

## 5. Hard Rules Checklist (must-pass, not scored)

- [ ] Target site(s) are fully public — no login walls, no paywalls, no personal data
- [ ] Target is not already covered by Bright Data's 800+ pre-built scrapers (use a niche site or your own mock page)
- [ ] Repository includes clear setup instructions a judge can follow to reproduce
- [ ] `.env` and all API tokens are excluded from repo and not visible in the demo video
