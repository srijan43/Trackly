import React, { useState } from 'react';
import MainLayout from '../../layouts/MainLayout';
import {
  Bell,
  MessageSquare,
  UserPlus,
  CheckCircle2,
  Clock,
  Check,
} from 'lucide-react';
import Button from '../../components/ui/Button';
import { useDispatch, useSelector } from 'react-redux';
import { fetchNotifications, markAsReadAsync, markAllAsReadAsync } from '../../store/slices/notificationSlice';
import { formatDistanceToNow } from 'date-fns';


const Notifications = () => {
  const dispatch = useDispatch();
  const { items: notifications, loading } = useSelector((state) => state.notifications);
  const [filter, setFilter] = useState('All');

  React.useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  const filteredNotifications = notifications.filter(n => {
    if (filter === 'All') return true;
    if (filter === 'Unread') return !n.isRead;
    if (filter === 'Comments') return n.type === 'comment';
    if (filter === 'Assignments') return n.type === 'assignment';
    return true;
  });

  const getIcon = (type) => {
    switch (type) {
      case 'comment': return MessageSquare;
      case 'assignment': return UserPlus;
      case 'status_change': return CheckCircle2;
      case 'invite': return UserPlus;
      case 'reminder': return Clock;
      default: return Bell;
    }
  };

  return (
    <MainLayout>
      <div className="max-w-3xl mx-auto p-8 animate-rise">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl font-medium text-ink">Notifications</h1>
          <Button variant="secondary" onClick={() => dispatch(markAllAsReadAsync())}>
            <Check size={16} className="mr-2" />
            Mark all as read
          </Button>
        </div>

        <div className="mb-6 flex gap-6 border-b border-line">
          {['All', 'Unread', 'Comments', 'Assignments'].map((f) => (
            <button
              key={f}
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={`-mb-px h-10 border-b-2 text-sm font-medium transition-colors ${
                filter === f ? 'border-lagoon text-ink' : 'border-transparent text-ink-3 hover:text-ink'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {loading && notifications.length === 0 ? (
          <p className="py-20 text-center text-sm text-ink-3">Loading notifications</p>
        ) : filteredNotifications.length === 0 ? (
          <p className="py-20 text-center text-sm text-ink-3">Nothing here</p>
        ) : (
          <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
            {filteredNotifications.map((notif) => {
              const Icon = getIcon(notif.type);
              return (
                <li
                  key={notif._id}
                  className={`flex items-start gap-4 px-6 py-4 transition-colors ${notif.isRead ? '' : 'cursor-pointer hover:bg-raised'}`}
                  onClick={() => !notif.isRead && dispatch(markAsReadAsync(notif._id))}
                >
                  <Icon size={18} strokeWidth={1.75} className="mt-0.5 flex-shrink-0 text-ink-3" />
                  <div className="min-w-0 flex-1">
                    <p className={`text-sm ${notif.isRead ? 'text-ink-2' : 'text-ink'}`}>{notif.message}</p>
                    <p className="mt-1 text-sm text-ink-3">
                      {[notif.sender?.username, notif.project?.name, `${formatDistanceToNow(new Date(notif.createdAt))} ago`].filter(Boolean).join(' · ')}
                    </p>
                  </div>
                  {!notif.isRead && <span className="mt-1.5 h-2 w-2 flex-shrink-0 rounded-full bg-garnet" title="Unread" />}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </MainLayout>
  );
};

export default Notifications;
