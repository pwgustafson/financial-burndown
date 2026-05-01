import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { Projection } from '../types';

const fmt = (n: number) =>
  n.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  });

interface Props {
  projection: Projection;
  targetEndingBalance: number;
}

export function BurndownChart({ projection, targetEndingBalance }: Props) {
  const data = projection.rows.map((r) => ({
    month: r.monthLabel,
    closing: Math.round(r.closing),
    income: Math.round(r.income),
  }));

  return (
    <div className="bg-white rounded-lg border border-slate-200 p-4 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-800 mb-3">
        Cash balance over the next {projection.rows.length} months
      </h2>
      <ResponsiveContainer width="100%" height={340}>
        <AreaChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="balanceFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" stopOpacity={0.35} />
              <stop offset="100%" stopColor="#6366f1" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="month" stroke="#64748b" tick={{ fontSize: 12 }} />
          <YAxis
            stroke="#64748b"
            tick={{ fontSize: 12 }}
            tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
          />
          <Tooltip
            formatter={(value) => fmt(Number(value))}
            contentStyle={{
              borderRadius: 6,
              border: '1px solid #e2e8f0',
              fontSize: 13,
            }}
          />
          <ReferenceLine
            y={targetEndingBalance}
            stroke="#10b981"
            strokeDasharray="4 4"
            label={{
              value: `Target ${fmt(targetEndingBalance)}`,
              fill: '#10b981',
              fontSize: 11,
              position: 'insideTopRight',
            }}
          />
          <ReferenceLine y={0} stroke="#ef4444" strokeDasharray="2 2" />
          <Area
            type="monotone"
            dataKey="closing"
            stroke="#6366f1"
            strokeWidth={2.5}
            fill="url(#balanceFill)"
            name="Closing balance"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
