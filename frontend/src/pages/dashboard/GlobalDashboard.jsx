import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { format, isPast, isToday } from 'date-fns';
import { fetchProjects } from '../../store/slices/projectSlice';
import { fetchAssignedTasks } from '../../store/slices/taskSlice';
import { fetchAnalytics } from '../../store/slices/analyticsSlice';
import MainLayout from '../../layouts/MainLayout';
import MetricStrip from '../../components/MetricStrip';
import ProjectOverview from '../../components/ProjectOverview';
import WeeklyChart from '../../components/WeeklyChart';
import Button from '../../components/ui/Button';
import CreateProjectModal from '../../components/CreateProjectModal';
import { getStage } from '../../utils/stages';

const getDue = (dueDate) => {
  if (!dueDate) return { text: 'No due date', tone: 'text-ink-3' };
  const date = new Date(dueDate);
  if (isToday(date)) return { text: 'Today', tone: 'text-marigold-ink' };
  return { text: format(date, 'd MMM'), tone: isPast(date) ? 'text-garnet-ink' : 'text-ink-3' };
};

const GlobalDashboard = () => {
  const dispatch = useDispatch();
  const { assignedTasks } = useSelector((state) => state.tasks);
  const { metrics, weeklyData } = useSelector((state) => state.analytics);
  const [isCreateModalOpen, setIsCreateModalOpen] = React.useState(false);

  useEffect(() => {
    dispatch(fetchProjects());
    dispatch(fetchAssignedTasks());
    dispatch(fetchAnalytics());
  }, [dispatch]);

  const pendingTasks = assignedTasks.filter((task) => task.status !== 'Done');

  return (
    <MainLayout>
      <div className="p-8 space-y-6 animate-rise">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <h1 className="text-3xl font-medium text-ink">Overview</h1>
          <Button onClick={() => setIsCreateModalOpen(true)}>
            <Plus size={16} className="mr-2" />
            New project
          </Button>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
          <div className="xl:col-span-2 space-y-6 min-w-0">
            <ProjectOverview />
            <MetricStrip
              metrics={[
                { label: 'Projects', value: metrics.totalProjects },
                { label: 'Active', value: metrics.activeProjects },
                { label: 'Due in 7 days', value: metrics.recentDeadlines },
                { label: 'In review', value: metrics.issues },
              ]}
            />
            <WeeklyChart data={weeklyData} />
          </div>

          <section className="rounded-2xl border border-line bg-surface">
            <div className="flex items-baseline justify-between px-6 pt-6 pb-4">
              <h2 className="text-base font-medium text-ink">Assigned to you</h2>
              <span className="text-sm text-ink-3">{pendingTasks.length} open</span>
            </div>
            {pendingTasks.length > 0 ? (
              <ul className="px-3 pb-3">
                {pendingTasks.slice(0, 8).map((task) => {
                  const due = getDue(task.dueDate);
                  return (
                    <li key={task._id}>
                      <Link
                        to={task.project?._id ? `/projects/${task.project._id}` : '/tasks'}
                        className="flex items-start gap-3 rounded-lg px-3 py-3 hover:bg-raised transition-colors"
                      >
                        <span className={`mt-1.5 h-2 w-2 flex-shrink-0 rounded-full ${getStage(task.columnId).mark}`} title={getStage(task.columnId).label} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-ink">{task.title}</span>
                          <span className="block truncate text-sm text-ink-3">{task.project?.name || 'Project'}</span>
                        </span>
                        <span className={`flex-shrink-0 text-sm ${due.tone}`}>{due.text}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="px-6 pb-8 pt-2 text-sm text-ink-3">Nothing open. Tasks assigned to you show up here</p>
            )}
            {pendingTasks.length > 8 && (
              <Link to="/tasks" className="block border-t border-line px-6 py-4 text-sm font-medium text-lagoon-ink">
                See all tasks
              </Link>
            )}
          </section>
        </div>
      </div>
      <CreateProjectModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </MainLayout>
  );
};

export default GlobalDashboard;
