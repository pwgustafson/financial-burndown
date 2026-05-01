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

export function MonthlyTable({ projection }: Props) {
  return (
    <div className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden">
      <h2 className="text-lg font-semibold text-slate-800 px-4 py-3 border-b border-slate-200">
        Monthly breakdown
      </h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-slate-600 text-left">
            <tr>
              <th className="px-4 py-2 font-medium">Month</th>
              <th className="px-4 py-2 font-medium text-right">Opening</th>
              <th className="px-4 py-2 font-medium text-right">Income</th>
              <th className="px-4 py-2 font-medium text-right">Fixed exp</th>
              <th className="px-4 py-2 font-medium text-right">One-time</th>
              <th className="px-4 py-2 font-medium text-right">Variable</th>
              <th className="px-4 py-2 font-medium text-right">Closing</th>
            </tr>
          </thead>
          <tbody>
            {projection.rows.map((r, i) => {
              const isLow = r.monthLabel === projection.lowestMonth;
              return (
                <tr
                  key={r.month}
                  className={`border-t border-slate-100 ${
                    isLow ? 'bg-amber-50' : i % 2 ? 'bg-slate-50/40' : ''
                  }`}
                >
                  <td className="px-4 py-2 font-medium text-slate-700">
                    {r.monthLabel}
                    {isLow && (
                      <span className="ml-2 text-xs text-amber-700">trough</span>
                    )}
                  </td>
                  <td className="px-4 py-2 text-right tabular-nums">
                    {fmt(r.opening)}
                  </td>
                  <td className="px-4 py-2 text-right tabular-nums text-emerald-700">
                    {r.income > 0 ? fmt(r.income) : '—'}
                  </td>
                  <td className="px-4 py-2 text-right tabular-nums text-slate-600">
                    {fmt(r.fixedExpense)}
                  </td>
                  <td className="px-4 py-2 text-right tabular-nums text-slate-600">
                    {r.oneTimeExpense > 0 ? fmt(r.oneTimeExpense) : '—'}
                  </td>
                  <td className="px-4 py-2 text-right tabular-nums text-slate-600">
                    {fmt(r.variableBudget)}
                  </td>
                  <td
                    className={`px-4 py-2 text-right tabular-nums font-semibold ${
                      r.closing < 0
                        ? 'text-red-600'
                        : 'text-slate-900'
                    }`}
                  >
                    {fmt(r.closing)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
