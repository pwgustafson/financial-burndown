# Financial Burndown

A small tool for projecting personal cash-flow over the next 9–12 months and
finding the monthly discretionary budget you need to stick to in order to land
at a target ending balance — without dipping into the red along the way.

You give it your knowns (salary, rental, RSU vest dates, mortgage, school,
car, etc.) and it tells you the largest sustainable monthly credit-card /
discretionary spend, the trough month where things get tight, and a chart of
how your cash balance moves over the horizon.

## Status

- **Phase 1 (current)**: static React + TypeScript single-page app. Inputs
  come from a local JSON file you edit by hand. No backend.
- **Phase 2 (planned)**: FastAPI backend, persistent storage, in-app editing
  of inputs, named scenarios. See [SPEC.md](./SPEC.md).

## Quick start

```bash
cd phase1
npm install
npm run dev
```

Open http://localhost:5173/ — the app loads with the example inputs.

## Using your own numbers

The app loads from `phase1/src/data/inputs.json` if it exists, and falls back
to `inputs.example.json` otherwise. To plug in real numbers:

```bash
cp phase1/src/data/inputs.example.json phase1/src/data/inputs.json
# edit phase1/src/data/inputs.json with your actual figures
```

`inputs.json` is gitignored — your real numbers stay local.

## Inputs reference

| Field | Type | Notes |
|---|---|---|
| `starting_balance` | number | Cash on hand at the start of the horizon. |
| `target_ending_balance` | number | What you want left at the end. |
| `horizon_months` | number | How many months to project (9–12 typical). |
| `start_month` | `"YYYY-MM"` | Optional. Defaults to first of the current month. |
| `min_balance` | number | Optional floor. Default `0` — the solver won't let any month dip below this. |
| `salary.monthly_net` | number | Take-home per month. |
| `rental.monthly_net` | number | Net rental income per month. |
| `rsu_vests[]` | array | `{ vest_date, shares, assumed_price, withholding_rate, label }`. Net cash = shares × price × (1 − withholding). Default withholding 0.4. |
| `fixed_expenses[]` | array | `{ label, amount }` — repeats every month for the horizon. |
| `one_time_expenses[]` | array | `{ date, amount, label }` — applied in the matching month. |
| `one_time_income[]` | array | Same shape as one-time expenses. |

## How the budget is solved

The tool picks the **largest flat monthly variable budget** (`V`) such that:

- The closing balance lands at or above `target_ending_balance` at the end of
  the horizon.
- No month along the way drops below `min_balance`.

For each month *t*, it computes the upper bound on `V` that satisfies that
month's floor, then takes the minimum across all months. The tightest month
is reported as the "binding month" — that's the one that's actually limiting
your spend, often the dip *before* a lumpy income event like an RSU vest.

You can override the solved value with the slider in the **What-if** panel to
see how different CC targets reshape the burndown.

## Layout

```
financial-burndown/
├── README.md
├── SPEC.md                       # full project spec, phase 1 and 2
└── phase1/
    ├── src/
    │   ├── App.tsx
    │   ├── lib/projection.ts     # the projection / solver engine
    │   ├── components/
    │   └── data/
    │       ├── inputs.example.json   # committed, fake numbers
    │       └── inputs.json           # gitignored, your real numbers
    └── package.json
```
