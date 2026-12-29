import React from 'react';

const Toggle = ({ checked, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={Boolean(checked)}
    aria-label={label}
    onClick={onChange}
    className={`relative h-6 w-10 flex-shrink-0 rounded-full transition-colors duration-150 ${checked ? 'bg-action' : 'bg-todo'}`}
  >
    <span className={`absolute left-1 top-1 h-4 w-4 rounded-full bg-white transition-transform duration-150 ease-track ${checked ? 'translate-x-4' : ''}`} />
  </button>
);

export default Toggle;
