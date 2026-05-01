interface Props {
  startingBalance: number;
  variableBudget: number;
  requiredVariableBudget: number;
  onStartingBalanceChange: (n: number) => void;
  onVariableBudgetChange: (n: number) => void;
  onReset: () => void;
}

const fmt = (n: number) =>
  n.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  });

export function WhatIfPanel({
  startingBalance,
  variableBudget,
  requiredVariableBudget,
  onStartingBalanceChange,
  onVariableBudgetChange,
  onReset,
}: Props) {
  return (
    <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold text-slate-800">What-if</h2>
        <button
          onClick={onReset}
          className="text-xs text-indigo-600 hover:text-indigo-800"
        >
          reset to solved
        </button>
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex justify-between text-sm mb-1">
            <label className="text-slate-700 font-medium">Starting balance</label>
            <span className="tabular-nums text-slate-900 font-semibold">
              {fmt(startingBalance)}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={200000}
            step={500}
            value={startingBalance}
            onChange={(e) => onStartingBalanceChange(Number(e.target.value))}
            className="w-full accent-indigo-600"
          />
        </div>

        <div>
          <div className="flex justify-between text-sm mb-1">
            <label className="text-slate-700 font-medium">
              Monthly CC target
            </label>
            <span className="tabular-nums text-slate-900 font-semibold">
              {fmt(variableBudget)}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={Math.max(15000, requiredVariableBudget * 2)}
            step={50}
            value={variableBudget}
            onChange={(e) => onVariableBudgetChange(Number(e.target.value))}
            className="w-full accent-indigo-600"
          />
          <div className="flex justify-between text-xs text-slate-500 mt-1">
            <span>Discretionary / groceries / gas</span>
            <span>
              Max sustainable:{' '}
              <span className="font-medium text-slate-700">
                {fmt(requiredVariableBudget)}
              </span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
