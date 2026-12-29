import React from 'react';

// Three lines, one per palette colour. Each line is a piece of work and each stop is a task.
const LINES = [
  { color: 'var(--lagoon)', d: 'M-400 110 H170 L264 204 H440 L514 130 H1100' },
  { color: 'var(--marigold)', d: 'M-400 330 H110 L224 216 H400 L494 310 H1100' },
  { color: 'var(--garnet)', d: 'M-400 450 H100 L250 300 H340 L440 400 H1100' },
];

const STOPS = [
  { x: 90, y: 110, label: 'Draft copy', side: 'top' },
  { x: 60, y: 330, label: 'Wireframes', side: 'bottom' },
  { x: 60, y: 450, label: 'Fix login', side: 'bottom' },
  { x: 290, y: 300, label: 'Test on mobile', side: 'top' },
  { x: 500, y: 400, label: 'Sign-off', side: 'bottom' },
  { x: 560, y: 130, label: 'Publish', side: 'top' },
  { x: 540, y: 310, label: 'Handover', side: 'bottom' },
];

const OFFSETS = {
  top: { dx: 0, dy: -20 },
  bottom: { dx: 0, dy: 30 },
};

const TransitMap = ({ className = '' }) => (
  <svg viewBox="0 0 640 500" overflow="visible" className={className} role="img" aria-label="A transit map where each stop is a task and the lines meet at a shared review">
    {LINES.map((line, i) => (
      <path
        key={line.color}
        d={line.d}
        pathLength="1"
        strokeDasharray="1"
        className="animate-draw"
        style={{ animationDelay: `${i * 120}ms` }}
        fill="none"
        stroke={line.color}
        strokeWidth="10"
        strokeLinejoin="round"
      />
    ))}

    {/* Interchange where two lines run together */}
    <rect x="300" y="194" width="72" height="32" rx="16" fill="#fff" />
    <text x="336" y="180" textAnchor="middle" className="fill-white text-[15px] font-medium">Team review</text>

    {STOPS.map(({ x, y, label, side }) => {
      const { dx, dy } = OFFSETS[side];
      return (
        <g key={label}>
          <circle cx={x} cy={y} r="8" fill="#fff" />
          <text x={x + dx} y={y + dy} textAnchor="middle" className="fill-rail-2 text-[15px]">{label}</text>
        </g>
      );
    })}
  </svg>
);

export default TransitMap;
