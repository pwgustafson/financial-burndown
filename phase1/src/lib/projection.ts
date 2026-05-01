import type {
  FixedExpense,
  Inputs,
  MonthRow,
  OneTimeFlow,
  Projection,
  RSUVest,
  RentalStream,
  SalaryStream,
} from '../types';

function firstOfCurrentMonth(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

function parseMonthKey(s: string): string {
  return s.slice(0, 7);
}

function addMonths(monthKey: string, n: number): string {
  const [y, m] = monthKey.split('-').map(Number);
  const total = y * 12 + (m - 1) + n;
  const ny = Math.floor(total / 12);
  const nm = (total % 12) + 1;
  return `${ny}-${String(nm).padStart(2, '0')}`;
}

function monthLabel(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(y, m - 1, 1);
  return d.toLocaleString('en-US', { month: 'short', year: '2-digit' });
}

function streamActiveAt(
  monthKey: string,
  start?: string,
  end?: string,
): boolean {
  if (start && monthKey < parseMonthKey(start)) return false;
  if (end && monthKey > parseMonthKey(end)) return false;
  return true;
}

function rsuNetCash(vest: RSUVest): number {
  const w = vest.withholding_rate ?? 0.4;
  return vest.shares * vest.assumed_price * (1 - w);
}

interface MonthCashflow {
  income: number;
  incomeBreakdown: { label: string; amount: number }[];
  fixedExpense: number;
  fixedBreakdown: { label: string; amount: number }[];
  oneTimeExpense: number;
  oneTimeBreakdown: { label: string; amount: number }[];
}

function buildMonthCashflows(
  inputs: Inputs,
  monthKeys: string[],
): MonthCashflow[] {
  return monthKeys.map((mk) => {
    const incomeBreakdown: { label: string; amount: number }[] = [];
    const fixedBreakdown: { label: string; amount: number }[] = [];
    const oneTimeBreakdown: { label: string; amount: number }[] = [];

    const salary: SalaryStream | undefined = inputs.salary;
    if (salary && streamActiveAt(mk, salary.start_month, salary.end_month)) {
      incomeBreakdown.push({ label: 'Salary (net)', amount: salary.monthly_net });
    }

    const rental: RentalStream | undefined = inputs.rental;
    if (rental && streamActiveAt(mk, rental.start_month, rental.end_month)) {
      incomeBreakdown.push({ label: 'Rental (net)', amount: rental.monthly_net });
    }

    (inputs.rsu_vests ?? []).forEach((v: RSUVest) => {
      if (parseMonthKey(v.vest_date) === mk) {
        const net = rsuNetCash(v);
        incomeBreakdown.push({
          label: v.label ?? `RSU vest ${v.vest_date}`,
          amount: net,
        });
      }
    });

    (inputs.one_time_income ?? []).forEach((o: OneTimeFlow) => {
      if (parseMonthKey(o.date) === mk) {
        incomeBreakdown.push({ label: o.label, amount: o.amount });
      }
    });

    (inputs.fixed_expenses ?? []).forEach((e: FixedExpense) => {
      if (streamActiveAt(mk, e.start_month, e.end_month)) {
        fixedBreakdown.push({ label: e.label, amount: e.amount });
      }
    });

    (inputs.one_time_expenses ?? []).forEach((o: OneTimeFlow) => {
      if (parseMonthKey(o.date) === mk) {
        oneTimeBreakdown.push({ label: o.label, amount: o.amount });
      }
    });

    const income = incomeBreakdown.reduce((s, x) => s + x.amount, 0);
    const fixedExpense = fixedBreakdown.reduce((s, x) => s + x.amount, 0);
    const oneTimeExpense = oneTimeBreakdown.reduce((s, x) => s + x.amount, 0);

    return {
      income,
      incomeBreakdown,
      fixedExpense,
      fixedBreakdown,
      oneTimeExpense,
      oneTimeBreakdown,
    };
  });
}

export function project(inputs: Inputs): Projection {
  const startMonth = inputs.start_month
    ? parseMonthKey(inputs.start_month)
    : firstOfCurrentMonth();
  const horizon = inputs.horizon_months;
  const monthKeys = Array.from({ length: horizon }, (_, i) =>
    addMonths(startMonth, i),
  );

  const cashflows = buildMonthCashflows(inputs, monthKeys);

  // Build cumulative net (income - fixed - one-time) per month, before variable.
  const minBalance = inputs.min_balance ?? 0;
  const target = inputs.target_ending_balance;
  const start = inputs.starting_balance;

  let cum = 0;
  const cumulativeNet: number[] = [];
  for (const cf of cashflows) {
    cum += cf.income - cf.fixedExpense - cf.oneTimeExpense;
    cumulativeNet.push(cum);
  }

  // For each month t (1..H): we need start + cumulativeNet[t-1] - V*t >= floor_t
  // floor_t = minBalance for t < H, target for t = H.
  // => V <= (start + cumulativeNet[t-1] - floor_t) / t
  const bounds: { t: number; bound: number; mk: string }[] = [];
  for (let i = 0; i < horizon; i++) {
    const t = i + 1;
    const floor = t === horizon ? target : minBalance;
    const bound = (start + cumulativeNet[i] - floor) / t;
    bounds.push({ t, bound, mk: monthKeys[i] });
  }

  let binding = bounds[0];
  for (const b of bounds) {
    if (b.bound < binding.bound) binding = b;
  }
  const requiredVariableBudget = Math.max(0, binding.bound);
  const feasible = binding.bound >= 0;

  const appliedVariableBudget =
    inputs.variable_budget_override !== undefined
      ? inputs.variable_budget_override
      : requiredVariableBudget;

  // Build rows with applied V.
  const rows: MonthRow[] = [];
  let balance = start;
  let lowestBalance = start;
  let lowestMonth = startMonth;
  let totalIncome = 0;
  let totalFixed = 0;
  let totalOneTime = 0;

  for (let i = 0; i < horizon; i++) {
    const cf = cashflows[i];
    const opening = balance;
    const closing =
      opening + cf.income - cf.fixedExpense - cf.oneTimeExpense - appliedVariableBudget;
    balance = closing;
    if (closing < lowestBalance) {
      lowestBalance = closing;
      lowestMonth = monthKeys[i];
    }
    totalIncome += cf.income;
    totalFixed += cf.fixedExpense;
    totalOneTime += cf.oneTimeExpense;

    rows.push({
      month: monthKeys[i],
      monthLabel: monthLabel(monthKeys[i]),
      opening,
      income: cf.income,
      incomeBreakdown: cf.incomeBreakdown,
      fixedExpense: cf.fixedExpense,
      fixedBreakdown: cf.fixedBreakdown,
      oneTimeExpense: cf.oneTimeExpense,
      oneTimeBreakdown: cf.oneTimeBreakdown,
      variableBudget: appliedVariableBudget,
      closing,
    });
  }

  return {
    rows,
    requiredVariableBudget,
    appliedVariableBudget,
    lowestBalance,
    lowestMonth: monthLabel(lowestMonth),
    totalIncome,
    totalFixedExpense: totalFixed,
    totalOneTimeExpense: totalOneTime,
    feasible,
    bindingMonth: monthLabel(binding.mk),
  };
}
