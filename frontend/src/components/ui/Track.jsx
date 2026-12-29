import React from 'react';
import { STAGES } from '../../utils/stages';

// Trackly's signature: one line showing where the work stands.
// Finished work fills from the left, work not started waits on the right.
const Track = ({ counts, size = 'sm', className = '' }) => {
  const segments = [...STAGES].reverse().filter((stage) => counts[stage.id] > 0);
  const label = STAGES.map((stage) => `${stage.label} ${counts[stage.id]}`).join(', ');
  const height = size === 'lg' ? 'h-3' : 'h-1.5';

  return (
    <div role="img" aria-label={label} title={label} className={`flex gap-0.5 ${height} ${className}`}>
      {segments.length === 0 && <span className="flex-1 rounded-full bg-todo opacity-50" />}
      {segments.map((stage) => (
        <span
          key={stage.id}
          className={`${stage.mark} first:rounded-l-full last:rounded-r-full`}
          style={{ flexGrow: counts[stage.id], flexBasis: 0 }}
        />
      ))}
    </div>
  );
};

export default Track;
