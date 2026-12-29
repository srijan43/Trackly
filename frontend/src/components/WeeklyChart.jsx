import React from 'react';
import { BarChart, Bar, Rectangle, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const SERIES = [
  { key: 'completed', label: 'Done', color: 'var(--lagoon)', mark: 'bg-lagoon' },
  { key: 'pending', label: 'Still open', color: 'var(--todo)', mark: 'bg-todo' },
];

const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-line bg-surface px-3 py-2 text-sm shadow-float">
      <p className="mb-1 text-ink-2">{label}</p>
      {SERIES.map((s) => (
        <p key={s.key} className="flex items-center gap-2 text-ink">
          <span className={`h-2 w-2 rounded-full ${s.mark}`} />
          {s.label}
          <span className="ml-auto pl-4 font-medium">{payload[0].payload[s.key]}</span>
        </p>
      ))}
    </div>
  );
};

// Only the segment on top of the stack gets rounded corners
const DoneBar = (props) => <Rectangle {...props} radius={props.payload.pending ? 0 : [4, 4, 0, 0]} />;

const WeeklyChart = ({ data, height = 'h-72' }) => {
  const isEmpty = data.every((d) => !d.completed && !d.pending);
  const tick = { fill: 'var(--ink-3)', fontSize: 12 };

  return (
    <section className="flex flex-col rounded-2xl border border-line bg-surface p-6">
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h3 className="text-base font-medium text-ink">Tasks updated, last 7 days</h3>
        <ul className="flex gap-4 text-sm text-ink-2">
          {SERIES.map((s) => (
            <li key={s.key} className="flex items-center gap-2">
              <span className={`h-2 w-2 rounded-full ${s.mark}`} />
              {s.label}
            </li>
          ))}
        </ul>
      </div>

      {isEmpty ? (
        <p className={`${height} flex items-center justify-center text-sm text-ink-3`}>No task changes this week</p>
      ) : (
        <div className={height}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 4, right: 0, bottom: 0, left: 0 }}>
              <CartesianGrid vertical={false} stroke="var(--line)" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={tick} dy={8} />
              <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={tick} width={28} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: 'var(--raised)' }} />
              <Bar dataKey="completed" shape={DoneBar} stackId="tasks" fill={SERIES[0].color} stroke="var(--surface)" strokeWidth={2} maxBarSize={24} isAnimationActive={false} />
              <Bar dataKey="pending" stackId="tasks" fill={SERIES[1].color} stroke="var(--surface)" strokeWidth={2} maxBarSize={24} radius={[4, 4, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <table className="sr-only">
        <caption>Tasks updated, last 7 days</caption>
        <thead><tr><th>Day</th>{SERIES.map((s) => <th key={s.key}>{s.label}</th>)}</tr></thead>
        <tbody>
          {data.map((d) => <tr key={d.name}><td>{d.name}</td><td>{d.completed}</td><td>{d.pending}</td></tr>)}
        </tbody>
      </table>
    </section>
  );
};

export default WeeklyChart;
