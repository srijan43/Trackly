import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchNotifications } from '../store/slices/notificationSlice';
import { MessageSquare, CheckCircle2, UserPlus, Bell } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const TYPE_ICONS = { comment: MessageSquare, assignment: UserPlus, status_change: CheckCircle2 };

const ActivityTimeline = () => {
  const dispatch = useDispatch();
  const { items: notifications, loading } = useSelector((state) => state.notifications);

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  const recent = notifications.slice(0, 5);

  return (
    <div className="bg-surface p-6 rounded-lg border border-line transition-colors">
      <h3 className="mb-6 text-base font-medium text-ink">Recent activity</h3>

      {loading && !recent.length ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex gap-3">
              <div className="w-10 h-10 rounded-lg bg-raised flex-shrink-0" />
              <div className="flex-1 space-y-2 pt-1">
                <div className="h-3 bg-raised rounded-full w-3/4" />
                <div className="h-2 bg-raised rounded-full w-1/3" />
              </div>
            </div>
          ))}
        </div>
      ) : recent.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <Bell size={32} className="text-ink-3 mb-3" />
          <p className="text-sm text-ink-3 font-medium">No recent activity</p>
        </div>
      ) : (
        <div className="relative space-y-5 before:absolute before:bottom-4 before:left-4 before:top-4 before:w-px before:bg-line">
          {recent.map((notif) => {
            const Icon = TYPE_ICONS[notif.type] || Bell;
            let timeAgo = 'just now';
            try {
              timeAgo = formatDistanceToNow(new Date(notif.createdAt)) + ' ago';
            } catch (_) {}

            return (
              <div key={notif._id} className="relative flex items-start gap-4">
                <div className="z-10 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-raised text-ink-2 ring-4 ring-surface">
                  <Icon size={16} strokeWidth={1.75} />
                </div>
                <div className="flex-1 min-w-0 pt-0.5">
                  <p className="text-sm text-ink leading-relaxed">
                    {notif.message}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    {notif.project?.name && (
                      <span className="text-xs text-ink-2">
                        {notif.project.name}
                      </span>
                    )}
                    {notif.project?.name && <span className="text-ink-3">·</span>}
                    <p className="text-xs text-ink-3">
                      {timeAgo}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ActivityTimeline;
