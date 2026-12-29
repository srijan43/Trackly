import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, NavLink } from 'react-router-dom';
import { logout } from '../store/slices/authSlice';
import {
  LayoutDashboard,
  Briefcase,
  CheckSquare,
  Users,
  Calendar,
  BarChart3,
  Bell,
  Settings,
  ShieldCheck,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut
} from 'lucide-react';
import Logo from './ui/Logo';

const Sidebar = () => {
  const [isCollapsed, setIsCollapsed] = useState(() => {
    const saved = localStorage.getItem('sidebarCollapsed');
    return saved === null ? window.innerWidth < 1024 : saved === 'true';
  });
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { unreadCount } = useSelector((state) => state.notifications);

  const handleLogout = async () => {
    await dispatch(logout());
    navigate('/login');
  };

  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: Briefcase, label: 'Projects', path: '/projects' },
    { icon: CheckSquare, label: 'Tasks', path: '/tasks' },
    { icon: Users, label: 'Teams', path: '/teams' },
    { icon: Calendar, label: 'Calendar', path: '/calendar' },
    { icon: BarChart3, label: 'Analytics', path: '/analytics' },
    { icon: Bell, label: 'Notifications', path: '/notifications' },
    { icon: Settings, label: 'Settings', path: '/settings' },
  ];

  const toggleCollapsed = () => {
    localStorage.setItem('sidebarCollapsed', String(!isCollapsed));
    setIsCollapsed(!isCollapsed);
  };

  const renderLink = ({ icon: Icon, label, path }) => (
    <NavLink
      key={path}
      to={path}
      title={isCollapsed ? label : undefined}
      className={({ isActive }) => `
        relative flex items-center h-9 rounded-lg text-sm font-medium transition-colors
        ${isCollapsed ? 'justify-center' : 'gap-3 px-3'}
        ${isActive
          ? 'bg-white/10 text-white before:absolute before:left-0 before:top-2 before:bottom-2 before:w-[3px] before:rounded-full before:bg-marigold'
          : 'text-rail-2 hover:bg-white/5 hover:text-white'}
      `}
    >
      <Icon size={18} strokeWidth={1.75} className="flex-shrink-0" />
      {!isCollapsed && <span>{label}</span>}
      {!isCollapsed && label === 'Notifications' && unreadCount > 0 && (
        <span className="ml-auto text-xs text-white">{unreadCount}</span>
      )}
    </NavLink>
  );

  return (
    <aside className={`on-rail flex flex-col flex-shrink-0 h-screen sticky top-0 z-50 bg-rail border-r border-white/5 ${isCollapsed ? 'w-16' : 'w-60'}`}>
      <div className={`flex items-center h-14 flex-shrink-0 ${isCollapsed ? 'justify-center' : 'px-5'}`}>
        <Logo showName={!isCollapsed} />
      </div>

      <nav className="flex-1 px-3 pt-4 pb-4 space-y-0.5 overflow-y-auto [scrollbar-color:rgb(255_255_255/0.2)_transparent]">
        {navItems.map(renderLink)}
        <div className="pt-6">
          {!isCollapsed && <p className="px-3 pb-2 text-xs text-rail-2">Administration</p>}
          {renderLink({ icon: ShieldCheck, label: 'Admin panel', path: '/admin' })}
        </div>
      </nav>

      <div className="px-3 py-3 border-t border-white/10 space-y-0.5">
        <button
          onClick={toggleCollapsed}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={`flex items-center w-full h-9 rounded-lg text-sm font-medium text-rail-2 hover:bg-white/5 hover:text-white transition-colors ${isCollapsed ? 'justify-center' : 'gap-3 px-3'}`}
        >
          {isCollapsed ? <PanelLeftOpen size={18} strokeWidth={1.75} /> : <PanelLeftClose size={18} strokeWidth={1.75} />}
          {!isCollapsed && 'Collapse'}
        </button>
        <button
          onClick={handleLogout}
          aria-label="Log out"
          className={`flex items-center w-full h-9 rounded-lg text-sm font-medium text-rail-2 hover:bg-white/5 hover:text-white transition-colors ${isCollapsed ? 'justify-center' : 'gap-3 px-3'}`}
        >
          <LogOut size={18} strokeWidth={1.75} />
          {!isCollapsed && 'Log out'}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
