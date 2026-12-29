import React, { useState, useRef, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { ChevronDown, Check, SignalHigh, SignalMedium, SignalLow } from 'lucide-react';
import { formatDistanceToNow, isPast, isToday, isTomorrow, format } from 'date-fns';
import { updateTaskStatusAsync } from '../store/slices/taskSlice';
import { STAGES, getStage } from '../utils/stages';
import { AvatarStack } from './ui/Avatar';

const PRIORITY_ICONS = { High: SignalHigh, Medium: SignalMedium, Low: SignalLow };

function getDueDateLabel(dueDate, isDone) {
  if (!dueDate) return null;
  const d = new Date(dueDate);
  if (isDone) return { text: format(d, 'd MMM') };
  if (isToday(d))    return { text: 'Today',     urgent: true };
  if (isTomorrow(d)) return { text: 'Tomorrow',  urgent: true };
  if (isPast(d))     return { text: `${formatDistanceToNow(d)} overdue`, overdue: true };
  return { text: format(d, 'd MMM'), urgent: false };
}


// ─── Component ────────────────────────────────────────────────────────────────

const TaskCard = ({ task, onClick }) => {
  const dispatch = useDispatch();
  const [statusOpen, setStatusOpen] = useState(false);
  const [updating, setUpdating] = useState(false);
  const dropdownRef = useRef(null);

  const priority = task.priority || 'Medium';
  const PriorityIcon = PRIORITY_ICONS[priority] || SignalMedium;
  const dueDateInfo = getDueDateLabel(task.dueDate, task.columnId === 'done');

  const assignees = (task.assignees || []).filter(Boolean).map((a) =>
    typeof a === 'object' ? a : { _id: a, username: '?' }
  );
  const projectName = task.project?.name || null;

  // Current status derived from columnId
  const currentStatus = getStage(task.columnId);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e) => { if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setStatusOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleStatusChange = async (e, option) => {
    e.stopPropagation(); // don't open drawer
    setStatusOpen(false);
    if (option.id === task.columnId) return;
    setUpdating(true);
    await dispatch(updateTaskStatusAsync({
      taskId:   task._id || task.id,
      status:   option.status,
      columnId: option.id,
    }));
    setUpdating(false);
  };

  const dueTone = dueDateInfo?.overdue
    ? 'text-garnet-ink'
    : dueDateInfo?.urgent ? 'text-marigold-ink' : 'text-ink-3';

  return (
    <div
      onClick={() => onClick && onClick(task)}
      className="mb-2 cursor-pointer select-none rounded-xl border border-line bg-surface p-4 transition-colors hover:border-line-strong"
    >
      {projectName && <p className="mb-1 truncate text-xs text-ink-3">{projectName}</p>}
      <h4 className="text-sm font-medium leading-snug text-ink line-clamp-2">{task.title}</h4>

      <div className="mt-3 flex items-center gap-4 text-xs text-ink-2">
        <span className="inline-flex items-center gap-1" title={`${priority} priority`}>
          <PriorityIcon size={14} />
          {priority}
        </span>
        {dueDateInfo && <span className={dueTone}>{dueDateInfo.text}</span>}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <div ref={dropdownRef} className="relative" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={(e) => { e.stopPropagation(); setStatusOpen(o => !o); }}
            disabled={updating}
            aria-haspopup="menu"
            aria-expanded={statusOpen}
            className={`inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-opacity ${currentStatus.soft} ${updating ? 'opacity-60' : 'hover:opacity-80'}`}
          >
            {updating ? 'Saving…' : currentStatus.label}
            <ChevronDown size={12} />
          </button>

          {statusOpen && (
            <div role="menu" className="absolute bottom-full left-0 z-50 mb-1.5 min-w-[160px] rounded-xl border border-line bg-surface p-1 shadow-float animate-rise">
              {STAGES.map((option) => (
                <button
                  key={option.id}
                  role="menuitem"
                  onClick={(e) => handleStatusChange(e, option)}
                  className="flex h-8 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-sm text-ink transition-colors hover:bg-raised"
                >
                  <span className={`h-2 w-2 rounded-full ${option.mark}`} />
                  {option.label}
                  {option.id === currentStatus.id && <Check size={14} className="ml-auto text-ink-3" />}
                </button>
              ))}
            </div>
          )}
        </div>

        <AvatarStack people={assignees} max={3} size="sm" />
      </div>
    </div>
  );
};

export default TaskCard;
