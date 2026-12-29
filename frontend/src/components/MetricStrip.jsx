import React from 'react';

// A row of figures sharing one surface, divided by hairlines.
const MetricStrip = ({ metrics }) => (
  <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line bg-clip-padding lg:grid-cols-[repeat(auto-fit,minmax(0,1fr))]">
    {metrics.map(({ label, value, note }) => (
      <div key={label} className="flex flex-col bg-surface px-6 py-5">
        <dt className="text-sm text-ink-2">{label}</dt>
        <dd className="mt-2 text-3xl font-medium leading-none text-ink">{value}</dd>
        {note && <dd className="mt-2 text-xs text-ink-3">{note}</dd>}
      </div>
    ))}
  </dl>
);

export default MetricStrip;
