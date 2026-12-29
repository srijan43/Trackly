import React from 'react';

const Segmented = ({ options, value, onChange, label, className = '' }) => (
  <div role="group" aria-label={label} className={`flex h-10 rounded-lg bg-raised p-1 ${className}`}>
    {options.map((option) => (
      <button
        key={option}
        type="button"
        aria-pressed={value === option}
        onClick={() => onChange(option)}
        className={`flex-1 rounded-md px-4 text-sm font-medium transition-colors ${value === option ? 'bg-surface text-ink' : 'text-ink-2 hover:text-ink'}`}
      >
        {option}
      </button>
    ))}
  </div>
);

export default Segmented;
