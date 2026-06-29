import React from 'react';
import { useSelector } from 'react-redux';
import ThemeToggle from './ThemeToggle';

const Navbar = () => {
  const { user } = useSelector((state) => state.auth);

  const getInitials = (username) => {
    if (!username) return '??';
    return username.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <header className="h-20 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl border-b border-slate-100 dark:border-slate-800 sticky top-0 z-40 px-8 flex items-center justify-between transition-colors">
      <div className="flex-1" />

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1 bg-slate-100/50 dark:bg-slate-800/50 p-1.5 rounded-2xl border border-slate-50 dark:border-slate-700">
          <ThemeToggle />
        </div>

        <div className="mx-2 w-px h-8 bg-slate-100 hidden sm:block"></div>

        <div className="flex items-center gap-3 pl-2">
          <div className="text-right hidden lg:block">
            <p className="text-xs font-black text-slate-900 dark:text-slate-100 leading-none">{user?.username || 'Guest'}</p>
            <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 uppercase tracking-tighter font-bold">{user?.role || 'User'}</p>
          </div>
          <div className="w-10 h-10 rounded-2xl bg-white border-2 border-slate-100 p-0.5 shadow-sm">
            <div className="w-full h-full rounded-[0.85rem] bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white font-black text-xs overflow-hidden">
              {user?.avatar
                ? <img src={user.avatar} alt="avatar" className="w-full h-full object-cover" />
                : getInitials(user?.username)}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
