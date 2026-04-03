<div align="center">

# 🚀 TradePilot AI

[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)](#-license)
[![Vercel](https://img.shields.io/badge/Vercel-Deploy-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)

**An elite cryptocurrency trading dashboard** — simulated multi-agent AI swarm consensus, interactive backtesting, and dense real-time market visualization built for a premium terminal experience.

![TradePilot Hero](./docs/hero.png)

<sub>*Placeholder: add your dashboard screenshot to `docs/hero.png`.*</sub>

</div>

---

## ✨ Key Features

| Area | What you get |
|------|----------------|
| **Live Ticker Tape & Global Nav** | Horizontally scrollable quote strip with one-click symbol focus, sticky command palette entry, and a cohesive global navigation shell. |
| **Time Machine (Backtesting Slider)** | Scrub across a mock 30-day window to slice chart data and narrative context — ideal for storytelling and demo “what-if” sessions. |
| **Pro Charting with Compare Mode** | Plotly-powered line & candlestick views with side-by-side compare on large viewports, instrument selection, and risk-guide overlays when AI signals are present. |
| **AI Swarm Consensus Engine** | Multi-role narrative (Quant → Risk → Execution) with confidence scoring and staged UI feedback — powered by mock orchestration ready for API swap-in. |
| **Trade History Log & Live Whale Alerts** | Scrollable audit trail of agent decisions alongside a simulated whale-activity feed with compact, glanceable cards. |
| **Market Sentiment Heatmap** | Cross-asset sentiment grid for at-a-glance regime context in the dashboard layout. |

### Highlights in detail

- **Live Ticker Tape & Global Nav** — Keeps symbols and context one interaction away from every surface.

![Live Ticker Tape & Global Nav](./docs/feature-ticker-nav.png)

- **Time Machine (Backtesting Slider)** — Drives `sliceChartForTimeMachine` and aligns chart + indicator views to the selected “day.”

![Time Machine](./docs/feature-time-machine.png)

- **Pro Charting with Compare Mode** — Lazy-loaded Plotly bundle, responsive margins, compare grid layout, and optional TP/SL guides.

![Compare Mode Charts](./docs/feature-charts.png)

- **AI Swarm Consensus Engine** — Sidebar panel surfaces decision, reasoning, confidence, and swarm-style copy.

![AI Swarm Panel](./docs/feature-ai-swarm.png)

- **Trade History & Whale Alerts** — Dense tables and feeds with internal scroll and drag-reorder friendly widgets.

![Trade History & Whales](./docs/feature-history-whales.png)

- **Market Sentiment Heatmap** — Full-width sentiment block under the main widget grid.

![Sentiment Heatmap](./docs/feature-heatmap.png)

> **Note:** Screenshots above are **placeholders**. Add matching assets under `docs/` or update paths in this README.

---

## 🛠️ Tech Stack & Libraries

### Frontend framework

| Technology | Role |
|------------|------|
| **React 19** | UI composition, concurrent-friendly patterns, hooks-first architecture. |
| **TypeScript** | Strict typing across components, hooks, and domain types. |
| **Vite** | Fast dev server, optimized production builds, native ESM. |

### Data visualization

| Library | Role |
|---------|------|
| **Plotly.js** (`plotly.js-dist-min`) | Line stacks, candlesticks, annotations, responsive layout. |
| **react-plotly.js** | React bindings with factory resolution for reliable Vite interop. |

### Styling

| Tool | Role |
|------|------|
| **Tailwind CSS** | Utility-first layout, design tokens (surface, accents), scrollbar utilities. |
| **PostCSS / Autoprefixer** | CSS pipeline for production stylesheets. |

### Icons, motion & UX utilities

| Package | Role |
|---------|------|
| **Lucide React** | Consistent iconography across nav, charts, and controls. |
| **@dnd-kit** (core, sortable, utilities) | Accessible drag-and-drop for reorderable dashboard widgets. |

### Networking & tooling (foundation)

| Package | Role |
|---------|------|
| **Axios** | Prepared for future REST/WebSocket gateway integration. |
| **ESLint + typescript-eslint** | Linting for React and TypeScript sources. |

---

## 🧠 UI/UX Philosophy

TradePilot AI is built for **long sessions** in front of dense market data:

- **Glassmorphism & depth** — Frosted panels, soft borders, and layered shadows separate “surfaces” without heavy chrome.
- **Dark-first canvas** — Deep neutrals and cool bias reduce eye strain; buy/sell/accent hues are used **semantically**, not decoratively.
- **Hierarchy under load** — Typography scales (mono for numbers, sans for prose), restrained motion, and scroll regions keep tables and charts **legible** when the grid is full.
- **Progressive disclosure** — Command palette, compact compare charts, and collapsible narratives avoid overwhelming new users while rewarding power users.

---

## 🏗️ System Architecture & Data Flow

The application currently uses **client-side mock state** (`useTradingDashboard`) to simulate prices, OHLC series, AI outputs, and trade history. The diagram below shows how UI regions consume that state and how user actions flow back.

```mermaid
flowchart TB
  subgraph User["User interactions"]
    T[Ticker symbol clicks]
    TM[Time Machine slider]
    CP[Command palette]
    CMP[Compare mode toggle]
    AI[Run AI agent]
    DND[Reorder widgets]
  end

  subgraph State["Global dashboard state (React)"]
    UTD["useTradingDashboard()"]
    UTD --> SC[selectedCoin]
    UTD --> CC[compareCoin]
    UTD --> CD[chartData / compareChartData]
    UTD --> AI_OUT[aiDecision, reasoning, confidence]
    UTD --> TH[tradeHistory]
    UTD --> MK[Mock price generation]
  end

  subgraph UI["Presentation layer"]
    NAV[Navbar + TickerTape]
    CH[MarketChart x1/x2]
    TM_UI[TimeMachineSlider]
    SB[SidebarPanel / Swarm UI]
    WH[WhaleAlerts]
    TR[TradeHistory]
    HM[SentimentHeatmap]
    TI[TechnicalIndicators]
  end

  T --> SC
  TM --> SLICE["sliceChartForTimeMachine()"]
  SLICE --> CH
  SC --> CD
  CC --> CD
  CMP --> CH
  AI --> AI_OUT
  AI_OUT --> SB
  AI_OUT --> CH
  DND --> ORDER[widgetOrder state]

  SC --> NAV
  SC --> CH
  CD --> CH
  CD --> TI
  TH --> TR
  UTD -.-> WH
  UTD -.-> HM

  CP --> NAV

  style UTD fill:#1e1b4b,stroke:#818cf8,color:#f8fafc
  style CH fill:#0f172a,stroke:#38bdf8,color:#f8fafc
```

**Reading the diagram**

1. **Ticker / navbar** drive `selectedCoin`, which regenerates mock series and downstream AI context.
2. **Time Machine** slices the same series client-side — no network round-trip in the demo.
3. **Compare mode** mounts a second `MarketChart` fed by `compareCoin` and `compareChartData`.
4. **AI agent run** updates decision, narrative, confidence, and seeds history entries (mock).
5. **Whale alerts & heatmap** are largely self-contained demo streams/widgets but sit in the same dashboard shell for a unified story.

---

## 💻 Local Development Setup

### Prerequisites

- **Node.js** — LTS recommended (v20+).
- **npm** or **yarn** — lockfile-free clone works with npm by default.

> **Tip:** Use [nvm](https://github.com/nvm-sh/nvm) or [fnm](https://github.com/Schniz/fnm) to manage Node versions per project.

### Installation

```bash
git clone https://github.com/aliza-dev/tradepilot-ai.git
cd tradepilot-ai
```

```bash
npm install
```

### Running the app

```bash
npm run dev
```

Then open the URL Vite prints (typically `http://localhost:5173`).

### Other scripts

```bash
npm run build    # Typecheck + production bundle
npm run preview  # Serve the production build locally
npm run lint     # ESLint across the repo
```

---

## 📁 Comprehensive Project Structure

```
tradepilot-ai/
├── docs/                      # README assets (hero, feature screenshots)
├── public/                    # Static assets served as-is
├── src/
│   ├── @types/                # Shared TS contracts (AI, trading, trade history)
│   ├── api/                   # API client stubs / future backend integration
│   ├── assets/                # SVGs and static imports
│   ├── components/            # Feature UI (charts, panels, widgets, layout)
│   ├── constants/             # Market symbols, mock anchors
│   ├── hooks/                 # useTradingDashboard, useTypewriter, barrel exports
│   ├── lib/                   # Plotly factory resolution helpers
│   ├── pages/                 # Route-level pages (Dashboard)
│   ├── utils/                 # Audio, time-machine slicing, helpers
│   ├── App.tsx
│   ├── main.tsx
│   ├── index.css
│   └── vite-env.d.ts
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.json
├── tsconfig.app.json
├── vite.config.ts
└── README.md
```

> The npm package name is **`tradepilot-ai`** (`package.json`). Your local clone folder name can differ.

---

## 🚀 Deployment

This project is a **static SPA** after `npm run build` (output in `dist/`).

### Vercel

1. Import the Git repository in [Vercel](https://vercel.com/).
2. Framework preset: **Vite**.
3. Build command: `npm run build` — output directory: `dist`.
4. Deploy — environment variables are optional for the mock demo.

### Netlify

1. New site from Git → same repo.
2. Build: `npm run build` — publish directory: `dist`.
3. `npm run preview` locally to verify the production bundle before going live.

> For client-side routing (if you add React Router later), configure **SPA fallback** to `index.html` on your host.

---

## 🗺️ Future Roadmap

- **Live WebSocket integration** — Replace mock series with authenticated streaming quotes and order-book snapshots.
- **User authentication & profiles** — OAuth or email login, saved layouts, and alert preferences.
- **Real portfolio & wallet tracking** — PnL, exposure, and risk metrics wired to exchange or custodial APIs.

---

## 🤝 Contributing

Contributions are welcome — whether fixes, docs, or features.

1. **Fork** the repository and create a **feature branch** (`git checkout -b feat/amazing-feature`).
2. **Commit** with clear messages (`git commit -m 'feat: add amazing feature'`).
3. **Push** to your fork (`git push origin feat/amazing-feature`).
4. Open a **Pull Request** with a concise description, screenshots for UI changes, and any breaking-change notes.

Please keep PRs focused, run `npm run lint` before submitting, and match existing code style and component patterns.

---

## 📜 License

MIT License

Copyright (c) 2026 Aliza Tariq

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

---

## 📫 Let's Connect

<div align="center">

| | |
|--:|:--|
| **GitHub** | [**aliza-dev**](https://github.com/aliza-dev) |
| **LinkedIn** | [**Aliza Tariq**](https://www.linkedin.com/in/aliza-tariq-dev/) |
| **Email** | [alizait1192@gmail.com](mailto:alizait1192@gmail.com) |

*— Built with care by **Aliza Tariq** · TradePilot AI*

</div>
