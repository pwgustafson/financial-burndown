import { useMemo, useState } from 'react';
import exampleInputs from './data/inputs.example.json';
import { project } from './lib/projection';
import type { Inputs } from './types';
import { BurndownChart } from './components/BurndownChart';
import { Headline } from './components/Headline';
import { MonthlyExpenses } from './components/MonthlyExpenses';
import { MonthlyTable } from './components/MonthlyTable';
import { WhatIfPanel } from './components/WhatIfPanel';

const realInputsModule = import.meta.glob('./data/inputs.json', {
  eager: true,
  import: 'default',
}) as Record<string, Inputs>;
const realInputs: Inputs | null =
  realInputsModule['./data/inputs.json'] ?? null;

const baseInputs: Inputs = realInputs ?? (exampleInputs as Inputs);

export default function App() {
  const [startingBalance, setStartingBalance] = useState(
    baseInputs.starting_balance,
  );
  const [variableOverride, setVariableOverride] = useState<number | null>(null);

  const solved = useMemo(
    () => project({ ...baseInputs, starting_balance: startingBalance }),
    [startingBalance],
  );

  const projection = useMemo(
    () =>
      project({
        ...baseInputs,
        starting_balance: startingBalance,
        variable_budget_override:
          variableOverride !== null ? variableOverride : undefined,
      }),
    [startingBalance, variableOverride],
  );

  const usingRealData = realInputs !== null;

  return (
    <div className="min-h-screen px-6 py-6 max-w-7xl mx-auto">
      <header className="mb-5 flex items-baseline justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Financial burndown
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {projection.rows.length}-month projection · starts{' '}
            {projection.rows[0]?.monthLabel}
          </p>
        </div>
        {!usingRealData && (
          <span className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded px-2 py-1">
            using inputs.example.json — drop a real{' '}
            <code className="font-mono">src/data/inputs.json</code> to override
          </span>
        )}
      </header>

      <div className="space-y-4">
        <Headline projection={projection} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2">
            <BurndownChart
              projection={projection}
              targetEndingBalance={baseInputs.target_ending_balance}
            />
          </div>
          <div className="space-y-4">
            <WhatIfPanel
              startingBalance={startingBalance}
              variableBudget={projection.appliedVariableBudget}
              requiredVariableBudget={solved.requiredVariableBudget}
              onStartingBalanceChange={setStartingBalance}
              onVariableBudgetChange={setVariableOverride}
              onReset={() => setVariableOverride(null)}
            />
            <MonthlyExpenses inputs={baseInputs} />
          </div>
        </div>

        <MonthlyTable projection={projection} />
      </div>
    </div>
  );
}
