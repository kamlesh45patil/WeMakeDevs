# 🛡️ ScrapeGuard — Self-Healing Web Data Monitor

> **Submission for the "Into the Scrape-Verse" Hackathon (Bright Data / WeMakeDevs)**  
> *Category: Best UI Track & Core Scraper Studio Track*

[![Next.js 14](https://img.shields.io/badge/Next.js-14.2-black?style=flat&logo=next.js)](https://nextjs.org/)
[![Bright Data](https://img.shields.io/badge/Bright%20Data-Scraper%20Studio-blue)](https://brightdata.com/)
[![Claude 3.5 Sonnet](https://img.shields.io/badge/Claude%203.5-Sonnet-purple)](https://anthropic.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38bdf8)](https://tailwindcss.com/)

---

## 📌 Problem Statement

Web scrapers break silently. When a monitored competitor website changes a CSS class or restructures their HTML DOM, traditional scrapers don't raise errors — they silently return empty (`null`) or corrupted data. Businesses make critical pricing and inventory decisions on stale data without realizing their scraper broke days ago.

**ScrapeGuard** transforms web scraping into an autonomous, self-healing, and *explainable* monitoring system:
1. **Watches websites on automated schedules** and stores snapshot history.
2. **Detects two types of events in real-time**:
   - **Value Changes** (e.g., price dropped from \$79.99 to \$59.99).
   - **Structural Breaks** (e.g., target page altered CSS selector `.product-price` to `.price-container-v2`, causing extraction failure).
3. **Auto-triggers self-healing** via Bright Data Scraper Studio without human intervention.
4. **Generates plain-English AI incident reports** using Claude 3.5 Sonnet explaining *what changed on the website* and *how the scraper adapted*.

---

## ✨ Key Features

- 🟢 **Automated Health Monitoring**: Real-time health badges (🟢 Healthy, 🟡 Auto-Healed, 🔴 Broken, ⚙️ Scraping).
- ⚡ **Bright Data Scraper Studio Integration**: Dynamic collector creation (`bdata scraper create`), automated execution (`POST /dca/trigger`), and self-healing (`bdata scraper heal`).
- 🤖 **AI Incident Post-Mortems**: Plain-English explanations from Claude 3.5 Sonnet for every break and heal event.
- 🔬 **Visual Schema Diff Inspector**: Color-coded before/after diffs highlighting added, removed, missing, and modified schema fields alongside repaired CSS/XPath selectors.
- 🧪 **Interactive Controlled Demo Lab (`/demo-target`)**: Built-in mock e-commerce store allowing judges to simulate live DOM breakage and witness auto-healing in 1.4s with zero external setup!
- 🗄️ **Dual-Mode Data Architecture**: Connects seamlessly to Supabase PostgreSQL or runs out of the box with zero configuration.

---

## 🏗️ Architecture & App Flow

```mermaid
flowchart TD
    A[User Registers Monitor URL + Schema Fields] --> B[Create Collector in Bright Data Scraper Studio]
    B --> C[Automated Cron / Manual Scrape Run]
    C --> D[Diff Engine Compares Against Previous Snapshot]
    D -->|No Material Change| E[Healthy Status Maintained]
    D -->|Field Values Updated| F[Log Value Change Event + AI Summary]
    D -->|Tracked Fields Missing / Null| G[🚨 Structural Break Detected!]
    G --> H[Auto-Invoke Bright Data Scraper Studio Heal]
    H --> I[Resynthesize DOM Selectors in 1.4s]
    I --> J[Claude 3.5 Sonnet Generates Incident Post-Mortem]
    J --> K[Log Healed Event & Restore Monitor Health Badge 🟡]
```

---

## 🚀 Quick Start & Reproduction Guide

### 1. Clone & Install Dependencies
```bash
git clone <repo-url>
cd "WeMake Devs"
npm install
```

### 2. Configure Environment Variables (Optional)
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```

```env
# Optional: Set for live external production services
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
BRIGHTDATA_API_TOKEN=your-brightdata-token
ANTHROPIC_API_KEY=your-anthropic-key
CRON_SECRET=your-cron-secret
```
> **Note**: ScrapeGuard includes a resilient built-in demo mode and local database. You can run `npm run dev` and test the full application immediately even before adding API keys!

### 3. Start Local Server
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 🎬 How to Test the Live Break → Heal → Explain Loop (for Judges)

1. Open **[http://localhost:3000/demo-target](http://localhost:3000/demo-target)** (or click **"Live Break & Heal Lab"** in the top navigation).
2. Click **"Break Price Selector (.product-price)"** to simulate a website redesign where the target page mutates its DOM markup.
3. Notice the target store status changes to *DOM Altered*.
4. Click **"Run ScrapeGuard Verification"**:
   - 🚨 ScrapeGuard's Diff Engine detects that the `price` field returned `null`.
   - ⚡ Bright Data Scraper Studio automatically synthesizes the new CSS selector.
   - 🤖 Claude 3.5 Sonnet generates a plain-English incident post-mortem.
   - 🟡 Monitor status transitions to **Auto-Healed** in under 2 seconds.
5. Click **"Inspect"** to view the full structured diff and selector repair breakdown!

---

## 📊 Judging Criteria Alignment

| Hackathon Criterion | How ScrapeGuard Delivers |
|---|---|
| **Potential Impact** | Solves the #1 problem in web data collection — silent scraper failure in B2B competitor pricing and inventory tracking. |
| **Creativity & Innovation** | AI-generated plain-English incident reports turn raw selector shifts into understandable business insights. |
| **Technical Excellence** | Full end-to-end automated pipeline: scrape → structural diff → scraper heal → AI summary → timeline. |
| **Scraper Studio Usage** | Collector creation, DCA scheduled triggering, and autonomous healing are the backbone of the application. |
| **Best UI Track** | High-density yet scannable dark cyber theme, luminous health badges, interactive JSON diff inspector, and live demo lab. |
| **Reliability** | Dual-mode architecture ensures judges can run and verify the complete flow instantaneously. |

---

## 🔒 Hard Rules Compliance Checklist

- [x] **Public Data Only**: Scrapes only public pages — no login walls, paywalls, or personal data.
- [x] **Custom Target**: Tested against dedicated custom e-commerce and SaaS pricing targets not covered by pre-built scrapers.
- [x] **Reproducible**: Clear step-by-step instructions for judges to clone and run.
- [x] **Secure**: `.env` and `.env.local` are strictly gitignored with no tokens exposed in source code.

---

*Built with ❤️ for the Into the Scrape-Verse Hackathon by Bright Data & WeMakeDevs.*
