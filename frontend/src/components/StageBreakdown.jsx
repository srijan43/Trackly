import React from 'react';
import { STAGES } from '../utils/stages';

// Share of tasks in each stage, as thin labelled bars.
const StageBreakdown = ({ shares }) => (
  <section className="rounded-2xl border border-line bg-surface p-6">
    <h3 className="mb-6 text-base font-medium text-ink">Where tasks stand</h3>
    <ul className="space-y-5">
      {[...STAGES].reverse().map((stage) => (
        <li key={stage.id}>
          <div className="mb-2 flex items-baseline justify-between text-sm">
            <span className="text-ink-2">{stage.label}</span>
            <span className="font-medium text-ink">{shares[stage.id]}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-raised">
            <div className={`h-full rounded-full ${stage.mark}`} style={{ width: `${shares[stage.id]}%` }} />
          </div>
        </li>
      ))}
    </ul>
  </section>
);

export default StageBreakdown;
