import React from 'react';

const Card = ({ children, className = '', padding = 'p-8', hover = true }) => {
  return (
    <div className={`
      bg-surface rounded-2xl border border-line  transition-colors duration-300
      ${hover ? '  ' : ''}
      ${padding}
      ${className}
    `}>
      {children}
    </div>
  );
};

export default Card;
