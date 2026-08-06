# 📺 AnimePulse — Anime Schedule & Airing Tracker

> A high-performance, vibrant J-Pop styled web application for tracking ongoing seasonal anime broadcasts and live episode countdowns.

🌐 **Live Demo:** [https://anime-schedule-tracker-gold.vercel.app](https://anime-schedule-tracker-gold.vercel.app)

---

## ❓ What is this Project?

**AnimePulse** is a specialized anime schedule and airing tracker built with **SvelteKit**, **Svelte 5 Runes**, and **Tailwind CSS v4**. It focuses exclusively on active, currently airing seasonal series, displaying real-time countdown timers for upcoming episode releases, a weekly broadcast calendar (JST), and a personal watchlist manager.

## 🎯 Why Was This Created?

Most anime listing platforms focus on static databases or historical archives rather than real-time broadcast tracking. AnimePulse was created to provide:
1. **Accurate Broadcast Countdowns**: Dynamic JST-to-UTC episode release timers calculated from broadcast day and time parameters rather than static dates.
2. **Dedicated Airing Focus**: Automatically hides finished or non-airing shows to keep the dashboard focused strictly on active seasonal broadcasts.
3. **High-Performance UI**: Sub-millisecond client navigations, optimized layout containment (`content-visibility: auto`), and a dark J-Pop neon visual design.

## 🔌 Dual API Strategy: MyAnimeList v2 + Jikan v4

To ensure maximum availability, reliability, and speed, AnimePulse uses a hybrid dual-API architecture:

| API | Role | Purpose |
| :--- | :--- | :--- |
| **MyAnimeList API v2** *(Official)* | **Primary** | High-speed, official data source authenticated via server-side `X-MAL-CLIENT-ID`. Provides precise broadcast schedules (`day_of_the_week`, `start_time`) and seasonal series listings. |
| **Jikan API v4** *(Unofficial)* | **Fallback** | Open-source public REST proxy for MyAnimeList. Operates as an automatic, zero-config backup if the official MAL API is offline, unconfigured, or rate-limited. |

This hybrid design guarantees that the application remains resilient and functional without crashing due to single-point-of-failure API downtimes or rate-limit spikes (`HTTP 429`).

---

## ✨ Features

- ⏱️ **Dynamic Episode Countdowns**: Live per-second timers calculated from Japanese Standard Time (JST) broadcast slots.
- 📅 **Weekly Airing Calendar**: Seasonal releases categorized across Monday–Sunday buckets.
- 🔍 **Real-Time Seasonal Search**: Search ongoing titles instantly by Romaji or English names.
- 💖 **Client Watchlist**: LocalStorage-persisted bookmarks powered by Svelte 5 state runes.
- ⚡ **GPU-Optimized UI**: Hardware-accelerated Tailwind v4 styles with zero scroll latency.

---

## 🛠️ Tech Stack

- **Framework**: [SvelteKit](https://kit.svelte.dev/) (Svelte 5 Runes syntax)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Icons**: [Lucide Svelte](https://lucide.dev/)
- **Deployment**: [Vercel](https://vercel.com/)
- **APIs**: [MyAnimeList API v2](https://myanimelist.net/apiconfig/references/api/v2) & [Jikan API v4](https://jikan.moe/)

---

## 🚀 Getting Started

### 1. Clone & Install
```bash
git clone https://github.com/your-username/anime-schedule-tracker.git
cd anime-schedule-tracker
npm install
```

### 2. Environment Configuration
Create a `.env` file in the project root:
```env
MAL_CLIENT_ID="your_myanimelist_client_id_here"
```

### 3. Run Development Server
```bash
npm run dev
```

### 4. Production Build
```bash
npm run build
npm run preview
