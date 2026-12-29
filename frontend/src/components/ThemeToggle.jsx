import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Sun, Moon } from 'lucide-react';
import { toggleTheme } from '../store/slices/themeSlice';

const ThemeToggle = ({ className = '' }) => {
  const dispatch = useDispatch();
  const theme = useSelector((state) => state.theme.mode);
  const label = theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode';

  return (
    <button
      onClick={() => dispatch(toggleTheme())}
      className={`p-2 text-ink-2 hover:text-ink hover:bg-raised rounded-lg transition-colors ${className}`}
      title={label}
      aria-label={label}
    >
      {theme === 'light' ? <Moon size={18} strokeWidth={1.75} /> : <Sun size={18} strokeWidth={1.75} />}
    </button>
  );
};

export default ThemeToggle;
