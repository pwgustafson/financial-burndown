import type { Inputs } from '../types';

const fmt = (n: number) =>
  n.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  });

interface Props {
  inputs: Inputs;
}

export function MonthlyExpenses({ inputs }: Props) {
  const fixed = inputs.fixed_expenses ?? [];
  const totalFixed = fixed.reduce((s, e) => s + e.amount, 0);
  const oneTime = (inputs.one_time_expenses ?? [])
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date));

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-800 mb-3">
        Known expenses
      </h2>

      <div className="text-xs uppercase tracking-wide text-slate-500 font-medium mb-2">
        Monthly fixed
      </div>
      <ul className="divide-y divide-slate-100 mb-3">
        {fixed.map((e) => (
          <li
            key={e.label}
            className="flex justify-between py-1.5 text-sm text-slate-700"
          >
            <span>{e.label}</span>
            <span className="tabular-nums">{fmt(e.amount)}</span>
          </li>
        ))}
        <li className="flex justify-between py-1.5 text-sm font-semibold text-slate-900 border-t-2 border-slate-200">
          <span>Total / month</span>
          <span className="tabular-nums">{fmt(totalFixed)}</span>
        </li>
      </ul>

      {oneTime.length > 0 && (
        <>
          <div className="text-xs uppercase tracking-wide text-slate-500 font-medium mb-2 mt-4">
            Upcoming one-time
          </div>
          <ul className="divide-y divide-slate-100">
            {oneTime.map((e) => (
              <li
                key={`${e.date}-${e.label}`}
                className="flex justify-between py-1.5 text-sm text-slate-700"
              >
                <span>
                  {e.label}{' '}
                  <span className="text-xs text-slate-400">{e.date}</span>
                </span>
                <span className="tabular-nums">{fmt(e.amount)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
