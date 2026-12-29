import React from 'react';

const Badge = ({ children, variant = 'default', size = 'md', className = '' }) => {
  const baseStyles = 'inline-flex items-center justify-center font-semibold rounded-lg border';

  const variants = {
    default: 'bg-canvas text-ink-2 border-line',
    primary: 'bg-lagoon-soft text-lagoon-ink border-lagoon/30',
    success: 'bg-lagoon-soft text-lagoon-ink border-lagoon/30',
    warning: 'bg-marigold-soft text-marigold-ink border-marigold/30',
    danger: 'bg-garnet-soft text-garnet-ink border-garnet/30',
    purple: 'bg-lagoon-soft text-lagoon-ink border-lagoon/30',
    dark: 'bg-black/60 text-white border-line',
  };

  const sizes = {
    xs: 'px-1.5 py-0.5 text-[9px]',
    sm: 'px-2.5 py-1 text-xs',
    md: 'px-3 py-1.5 text-xs',
  };

  return (
    <span className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}>
      {children}
    </span>
  );
};

export default Badge;
