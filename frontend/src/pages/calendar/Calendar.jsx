import React, { useState } from 'react';
import MainLayout from '../../layouts/MainLayout';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Button from '../../components/ui/Button';
import Segmented from '../../components/ui/Segmented';
import { STAGES, getStage } from '../../utils/stages';
import { format } from 'date-fns';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAssignedTasks } from '../../store/slices/taskSlice';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const HOURS = Array.from({ length: 15 }, (_, i) => `${String(i + 7).padStart(2, '0')}:00`); // 07:00 – 21:00

const isInHours = (task) => {
  const hour = new Date(task.dueDate).getHours();
  return hour >= 7 && hour <= 21;
};

const TaskChip = ({ task }) => (
  <div
    title={`${task.title}, ${getStage(task.columnId).label}${task.project?.name ? `, ${task.project.name}` : ''}`}
    className={`truncate rounded-md px-2 py-1 text-xs font-medium ${getStage(task.columnId).soft}`}
  >
    {task.title}
  </div>
);

function buildEventsMap(tasks) {
  const map = {};
  tasks.forEach(task => {
    if (!task.dueDate) return;
    const d = new Date(task.dueDate);
    // key: YYYY-MM-DD (local)
    const key = `${d.getFullYear()}-${String(d.getMonth()).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    if (!map[key]) map[key] = [];
    map[key].push(task);
  });
  return map;
}

function getWeekDays(date) {
  const d = new Date(date);
  const day = d.getDay(); // 0 Sun
  const monday = new Date(d);
  monday.setDate(d.getDate() - day); // Start from Sunday
  return Array.from({ length: 7 }, (_, i) => {
    const dd = new Date(monday);
    dd.setDate(monday.getDate() + i);
    return dd;
  });
}

const CalendarPage = () => {
  const dispatch = useDispatch();
  const { assignedTasks } = useSelector((state) => state.tasks);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState('Month');

  React.useEffect(() => {
    dispatch(fetchAssignedTasks());
  }, [dispatch]);

  const month = currentDate.getMonth();
  const year = currentDate.getFullYear();
  const events = buildEventsMap(assignedTasks);

  const eventKey = (date) =>
    `${date.getFullYear()}-${String(date.getMonth()).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

  // Navigation
  const navigate = (dir) => {
    if (view === 'Month') setCurrentDate(new Date(year, month + dir, 1));
    else if (view === 'Week') {
      const d = new Date(currentDate);
      d.setDate(d.getDate() + dir * 7);
      setCurrentDate(d);
    } else {
      const d = new Date(currentDate);
      d.setDate(d.getDate() + dir);
      setCurrentDate(d);
    }
  };

  const setToday = () => setCurrentDate(new Date());

  // Header label
  const headerLabel = view === 'Month'
    ? `${MONTHS[month]} ${year}`
    : view === 'Week'
      ? (() => {
        const days = getWeekDays(currentDate);
        // Name both months when the week crosses into the next one
        return days[0].getMonth() === days[6].getMonth()
          ? `${format(days[0], 'd')} – ${format(days[6], 'd MMMM yyyy')}`
          : `${format(days[0], 'd MMM')} – ${format(days[6], 'd MMM yyyy')}`;
      })()
      : currentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

  // ── Month View ──
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startDay = new Date(year, month, 1).getDay();
  const prevMonthDays = Array.from({ length: startDay }, (_, i) => ({
    day: new Date(year, month, 0).getDate() - startDay + i + 1, current: false
  }));
  const currentMonthDays = Array.from({ length: daysInMonth }, (_, i) => ({ day: i + 1, current: true }));
  const filled = prevMonthDays.length + currentMonthDays.length;
  const nextMonthDays = Array.from({ length: (7 - (filled % 7)) % 7 }, (_, i) => ({ day: i + 1, current: false }));
  const calendarDays = [...prevMonthDays, ...currentMonthDays, ...nextMonthDays];
  const today = new Date();

  return (
    <MainLayout>
      <div className="p-8 animate-rise">
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <h1 className="mr-auto text-3xl font-medium text-ink">{headerLabel}</h1>
          <Button variant="secondary" onClick={setToday}>Today</Button>
          <div className="flex h-10 items-center rounded-lg border border-line-strong bg-surface p-1 text-ink-2">
            <button onClick={() => navigate(-1)} aria-label={`Previous ${view.toLowerCase()}`} className="flex h-8 w-8 items-center justify-center rounded-md transition-colors hover:bg-raised hover:text-ink">
              <ChevronLeft size={18} />
            </button>
            <button onClick={() => navigate(1)} aria-label={`Next ${view.toLowerCase()}`} className="flex h-8 w-8 items-center justify-center rounded-md transition-colors hover:bg-raised hover:text-ink">
              <ChevronRight size={18} />
            </button>
          </div>
          <Segmented label="Calendar view" options={['Month', 'Week', 'Day']} value={view} onChange={setView} />
        </div>

        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          {/* ── MONTH VIEW ── */}
          {view === 'Month' && (
            <>
              <div className="grid grid-cols-7 border-b border-line">
                {DAYS_SHORT.map(day => (
                  <div key={day} className="px-3 py-3 text-sm text-ink-3">{day}</div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-px bg-line">
                {calendarDays.map((item, i) => {
                  const key = `${year}-${String(month).padStart(2, '0')}-${String(item.day).padStart(2, '0')}`;
                  const dayEvents = item.current ? events[key] || [] : [];
                  const isToday = item.current && item.day === today.getDate() && month === today.getMonth() && year === today.getFullYear();
                  return (
                    <div key={i} className={`min-h-28 min-w-0 p-2 ${item.current ? 'bg-surface' : 'bg-canvas'}`}>
                      <span className={`mb-1 inline-flex h-7 min-w-7 items-center justify-center rounded-full px-1 text-sm ${
                        isToday ? 'bg-action font-medium text-on-action' : item.current ? 'text-ink' : 'text-ink-3'
                      }`}>
                        {item.day}
                      </span>
                      <div className="space-y-1">
                        {dayEvents.map((task) => <TaskChip key={task._id} task={task} />)}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* ── WEEK VIEW ── */}
          {view === 'Week' && (() => {
            const weekDays = getWeekDays(currentDate);
            return (
              <>
                <div className="grid grid-cols-[4.5rem_repeat(7,minmax(0,1fr))] border-b border-line-strong">
                  <div />
                  {weekDays.map((d) => {
                    const isToday = d.toDateString() === today.toDateString();
                    return (
                      <div key={d.toDateString()} className="min-h-28 border-l border-line p-2">
                        <p className="mb-2 flex items-center gap-1.5 text-sm text-ink-3">
                          {DAYS_SHORT[d.getDay()]}
                          <span className={`inline-flex h-7 min-w-7 items-center justify-center rounded-full px-1 ${isToday ? 'bg-action font-medium text-on-action' : 'text-ink'}`}>
                            {d.getDate()}
                          </span>
                        </p>
                        {/* Due dates have no time of day, so most tasks sit up here */}
                        <div className="space-y-1">
                          {(events[eventKey(d)] || []).filter((t) => !isInHours(t)).map((t) => <TaskChip key={t._id} task={t} />)}
                        </div>
                      </div>
                    );
                  })}
                </div>
                {HOURS.map((hour) => (
                  <div key={hour} className="grid min-h-12 grid-cols-[4.5rem_repeat(7,minmax(0,1fr))] border-b border-line last:border-0">
                    <div className="px-3 py-2 text-right text-xs text-ink-3">{hour}</div>
                    {weekDays.map((d) => (
                      <div key={d.toDateString()} className="space-y-1 border-l border-line p-1">
                        {(events[eventKey(d)] || [])
                          .filter((t) => new Date(t.dueDate).getHours() === parseInt(hour))
                          .map((t) => <TaskChip key={t._id} task={t} />)}
                      </div>
                    ))}
                  </div>
                ))}
              </>
            );
          })()}

          {/* ── DAY VIEW ── */}
          {view === 'Day' && (() => {
            const dayTasks = events[eventKey(currentDate)] || [];
            return (
              <>
                <div className="border-b border-line-strong px-6 py-5">
                  <h2 className="mb-3 text-sm font-medium text-ink">Due this day</h2>
                  {dayTasks.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {dayTasks.map((t) => <TaskChip key={t._id} task={t} />)}
                    </div>
                  ) : (
                    <p className="text-sm text-ink-3">Nothing due</p>
                  )}
                </div>
                {HOURS.map((hour) => {
                  const hourNum = parseInt(hour);
                  const isCurrentHour = today.toDateString() === currentDate.toDateString() && today.getHours() === hourNum;
                  return (
                    <div key={hour} className="flex min-h-14 border-b border-line last:border-0">
                      <div className={`w-20 flex-shrink-0 px-4 py-2 text-right text-xs ${isCurrentHour ? 'font-medium text-lagoon-ink' : 'text-ink-3'}`}>{hour}</div>
                      <div className={`flex flex-1 flex-wrap items-start gap-2 border-l p-2 ${isCurrentHour ? 'border-lagoon bg-lagoon-soft' : 'border-line'}`}>
                        {dayTasks
                          .filter((t) => new Date(t.dueDate).getHours() === hourNum)
                          .map((t) => <TaskChip key={t._id} task={t} />)}
                      </div>
                    </div>
                  );
                })}
              </>
            );
          })()}
        </div>

        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-2">
          {STAGES.map((stage) => (
            <li key={stage.id} className="flex items-center gap-2">
              <span className={`h-2 w-2 rounded-full ${stage.mark}`} />
              {stage.label}
            </li>
          ))}
        </ul>
      </div>
    </MainLayout>
  );
};

export default CalendarPage;
