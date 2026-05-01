import type { Projection } from '../types';

const fmt = (n: number) =>
  n.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  });

interface Props {
  projection: Projection;
}

function Stat({
  label,
  value,
  sub,
  tone = 'default',
}: {
  label: string;
  value: string;
  sub?: string;
  tone?: 'default' | 'good' | 'warn' | 'bad';
}) {
  const toneClass =
    tone === 'good'
      ? 'text-emerald-700'
      : tone === 'warn'
        ? 'text-amber-700'
        : tone === 'bad'
          ? 'text-red-600'
          : 'text-slate-900';
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-sm">
      <div className="text-xs uppercase tracking-wide text-slate-500 font-medium">
        {label}
      </div>
      <div className={`text-2xl font-semibold mt-1 tabular-nums ${toneClass}`}>
        {value}
      </div>
      {sub && <div className="text-xs text-slate-500 mt-1">{sub}</div>}
    </div>
  );
}

export function Headline({ projection }: Props) {
  const lowTone =
    projection.lowestBalance < 0
      ? 'bad'
      : projection.lowestBalance < 5000
        ? 'warn'
        : 'good';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
      <Stat
        label="Max monthly CC budget"
        value={fmt(projection.requiredVariableBudget)}
        sub={
          projection.feasible
            ? `Binding month: ${projection.bindingMonth}`
            : 'Infeasible — fixed costs exceed inflows'
        }
        tone={projection.feasible ? 'default' : 'bad'}
      />
      <Stat
        label="Lowest balance"
        value={fmt(projection.lowestBalance)}
        sub={`in ${projection.lowestMonth}`}
        tone={lowTone}
      />
      <Stat
        label="Total income (horizon)"
        value={fmt(projection.totalIncome)}
        tone="good"
      />
      <Stat
        label="Total fixed + one-time"
        value={fmt(
          projection.totalFixedExpense + projection.totalOneTimeExpense,
        )}
      />
    </div>
  );
}
