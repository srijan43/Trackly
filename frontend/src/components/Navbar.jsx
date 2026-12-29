import React from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { format } from 'date-fns';
import ThemeToggle from './ThemeToggle';
import Avatar from './ui/Avatar';

const Navbar = () => {
  const { user } = useSelector((state) => state.auth);
  const { unreadCount } = useSelector((state) => state.notifications);

  return (
    <header className="h-14 sticky top-0 z-40 px-8 flex items-center justify-between bg-canvas border-b border-line">
      <time className="text-sm text-ink-2" dateTime={format(new Date(), 'yyyy-MM-dd')}>
        {format(new Date(), 'EEEE, d MMMM')}
      </time>

      <div className="flex items-center gap-1">
        <ThemeToggle />
        <Link
          to="/notifications"
          aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
          className="relative p-2 text-ink-2 hover:text-ink hover:bg-raised rounded-lg transition-colors"
        >
          <Bell size={18} strokeWidth={1.75} />
          {unreadCount > 0 && <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-garnet ring-2 ring-canvas" />}
        </Link>
        <Link to="/settings" className="ml-2 flex items-center gap-2.5 rounded-lg py-1 pl-1 pr-2 hover:bg-raised transition-colors">
          <Avatar name={user?.username} src={user?.avatar} />
          <span className="hidden lg:block text-sm font-medium text-ink">{user?.username || 'Guest'}</span>
        </Link>
      </div>
    </header>
  );
};

export default Navbar;
