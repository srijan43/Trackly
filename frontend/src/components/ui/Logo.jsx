import React from 'react';

const Logo = ({ showName = true }) => (
  <span className="on-rail flex items-center gap-2.5 text-rail-ink">
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M2 6h20" stroke="var(--lagoon)" strokeWidth="4" strokeLinecap="round" />
      <path d="M12 6v5" stroke="var(--marigold)" strokeWidth="4" />
      <path d="M12 14v6" stroke="var(--garnet)" strokeWidth="4" strokeLinecap="round" />
      <circle cx="12" cy="6" r="2.5" fill="#fff" />
    </svg>
    {showName && <span className="text-lg font-semibold">Trackly</span>}
  </span>
);

export default Logo;
