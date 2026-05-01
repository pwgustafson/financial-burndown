# Financial Burndown — Project Spec

## Problem
Project a personal cash-flow "burndown" over the next 9–12 months given a mix of
known income streams and known expenses, and surface the **variable monthly
spending budget** required to stay solvent (or hit a target ending balance).

This is a single-user planning tool, not an accounting system. It models the
future, not the past.

---

## Core Model

### Time
- Granularity: **monthly buckets**, indexed by calendar month.
- Horizon: configurable, default 12 months from "today".
- Each month produces: opening balance → +inflows → −outflows → closing balance.

### Inputs

**Starting state**
- `starting_balance` — cash on hand at month 0.
- `target_ending_balance` — what you want left at the end of the horizon
  (default 0; can be negative if drawing down is acceptable).

**Income streams** (each can be recurring or one-time)
- *Salary*: monthly net take-home. Optional raise/bonus dates.
- *Rental income*: monthly net (after expenses you already net out manually).
- *RSU vests*: list of `{vest_date, shares, assumed_price, withholding_rate}`.
  - Net cash = `shares * price * (1 − withholding)`. Withholding rate is a
    user-set assumption (default 0.40) since actual depends on supplemental tax.
  - Treat as a one-time inflow on the vest month.
- *Other one-time income*: arbitrary `{date, amount, label}`.

**Expenses**
- *Fixed recurring*: mortgage, car payment, insurance, school tuition (if
  monthly), subscriptions. Each: `{label, amount, start_month, end_month?}`.
- *One-time*: tuition due dates, property tax, annual insurance, planned
  travel. Each: `{date, amount, label}`.
- *Variable / discretionary*: the bucket the tool **solves for** — groceries,
  gas, eating out, etc. The user can also pin a value here and let the tool
  show surplus/deficit instead.

### Output

**Per-month table**
| Month | Opening | Income | Fixed Exp | One-time Exp | Variable Budget | Closing |

**Headline numbers**
- *Required variable monthly budget*: the flat monthly discretionary spend
  that lands closing balance at `target_ending_balance` on the last month,
  assuming no month goes negative along the way.
  - If a flat number causes a mid-horizon negative balance, surface the
    binding month and suggest either (a) lower flat budget, or (b) tapered
    budget that respects the lowest-trough month.
- *Lowest projected balance* and the month it occurs.
- *Total inflows / outflows / net* across the horizon.

**Visuals (Phase 1 priority)**
- Line chart: closing balance over time (the burndown curve).
- Stacked bar: inflows vs outflows per month.
- Highlight: the trough month and the target ending balance line.

---

## Phase 1 — Proof of Concept

**Goal**: see the visualization and validate the model with real numbers.
No backend, no auth, no persistence beyond a local file.

**Stack**
- Vite + React + TypeScript (single-page static app).
- Charting: Recharts (simple, declarative, fits React well).
- Styling: Tailwind, kept minimal.
- No backend. Inputs come from a hand-edited `data/inputs.json` checked into
  the repo (gitignored if it has real numbers).

**Scope**
1. Load `inputs.json` at app start.
2. Compute the monthly projection in-browser (pure TS function, easy to unit
   test later).
3. Render: headline numbers, burndown line chart, monthly table.
4. A small "what-if" panel: sliders for variable budget and starting balance
   so the user can see the curve respond live.

**Out of scope for Phase 1**
- Editing inputs in the UI (edit the JSON file).
- Saving scenarios.
- Multiple users / login.
- Tax modeling beyond a flat RSU withholding rate.
- Investment growth, inflation adjustments.

**Definition of done for Phase 1**
- `npm run dev` boots the app.
- With a realistic `inputs.json`, the burndown curve and required-budget
  number match a hand-calculated spreadsheet.
- Sliders feel responsive (recompute < 50ms).

---

## Phase 2 — Full Application

**Stack**
- **Backend**: Python (FastAPI), Pydantic models mirroring the spec, SQLite
  via SQLAlchemy for persistence. Projection engine lifts from Phase 1's TS
  logic — port to Python and make it the source of truth.
- **Frontend**: React (keep Phase 1 components), now talking to the API.
- **Auth**: single-user to start (local password or magic link); can grow
  later.

**New capabilities**
- CRUD for income streams, expenses, and one-time events in the UI.
- **Scenarios**: save named projections ("base case", "if I lose rental
  income", "if RSUs vest at $X"). Compare two scenarios on one chart.
- Edit history / versioning of inputs (small, since it's one user).
- Export: CSV of the monthly table, PNG of the chart.
- Optional: pull current account balances via Plaid (decide later — adds
  meaningful complexity and ongoing cost).

**Open questions to resolve before Phase 2**
- Inflation / COLA modeling — worth it, or noise at this horizon?
- Tax handling for RSUs beyond flat withholding (true-up at year end)?
- Do we model investment accounts separately from cash, or is "cash on hand"
  the only thing that matters for burndown?

---

## Repository Layout (proposed)

```
financial-burndown/
├── SPEC.md                      # this file
├── phase1/                      # POC, static React app
│   ├── package.json
│   ├── vite.config.ts
│   ├── src/
│   │   ├── App.tsx
│   │   ├── lib/projection.ts    # pure projection engine
│   │   ├── components/
│   │   │   ├── BurndownChart.tsx
│   │   │   ├── MonthlyTable.tsx
│   │   │   └── WhatIfPanel.tsx
│   │   └── types.ts
│   └── data/
│       ├── inputs.example.json  # committed, fake numbers
│       └── inputs.json          # gitignored, real numbers
└── phase2/                      # added later
    ├── backend/                 # FastAPI
    └── frontend/                # React app, evolved from phase1
```

---

## Confirmed Decisions

- **Horizon**: 12 months. Note: RSU vests roughly every 6 months create lumpy
  inflows — the chart needs to make these spikes visible (don't smooth them
  away), and the trough-month detection needs to handle the dip *before* a
  vest, not just the end of the horizon.
- **Variable budget**: tool solves for it by default. A flat monthly number
  that lands the closing balance at `target_ending_balance` without going
  negative in any month along the way.
- **RSU withholding**: 40% sold to cover taxes (net cash = `shares * price * 0.60`).
- **Start of horizon**: first day of the current month.
- **Charting**: Recharts — simple, looks clean out of the box.
- **Usage cadence**: user checks roughly every 2–3 weeks, not daily. No need
  for live data feeds or real-time updates in Phase 1; static load on page
  open is fine.
- **Inputs**: hand-edited `phase1/data/inputs.json`, gitignored.
  `inputs.example.json` checked in with fake numbers. Phase 2 will migrate
  this to SQLite (or similar) behind the FastAPI backend.
