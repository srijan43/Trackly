import React from 'react';
import { avatarColor } from '../../utils/avatar';

const SIZES = {
  sm: 'w-6 h-6 text-xs',
  md: 'w-8 h-8 text-xs',
  lg: 'w-10 h-10 text-sm',
  xl: 'w-20 h-20 text-2xl',
};

const Avatar = ({ name = '', src, size = 'md', className = '' }) => (
  <span
    title={name}
    className={`${SIZES[size]} ${avatarColor(name)} inline-flex flex-shrink-0 items-center justify-center overflow-hidden rounded-full font-medium ${className}`}
  >
    {src ? <img src={src} alt="" className="h-full w-full object-cover" /> : name[0]?.toUpperCase() || '?'}
  </span>
);

export const AvatarStack = ({ people = [], max = 4, size = 'md', ring = 'ring-surface' }) => (
  <div className="flex -space-x-2">
    {people.slice(0, max).map((person, i) => (
      <Avatar key={person._id || i} name={person.username} src={person.avatar} size={size} className={`ring-2 ${ring}`} />
    ))}
    {people.length > max && (
      <span className={`${SIZES[size]} inline-flex items-center justify-center rounded-full bg-raised font-medium text-ink-2 ring-2 ${ring}`}>
        +{people.length - max}
      </span>
    )}
  </div>
);

export default Avatar;
