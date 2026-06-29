import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAnalytics } from '../store/slices/analyticsSlice';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import ProjectOverview from './ProjectOverview';
import MetricCard from './MetricCard';
import TaskCharts from './TaskCharts';
import TeamSection from './TeamSection';
import ActivityTimeline from './ActivityTimeline';
import {
  CheckSquare,
  Clock,
  AlertCircle,
  Layers
} from 'lucide-react';

const Dashboard = () => {
  const dispatch = useDispatch();
  const { metrics: analyticsMetrics } = useSelector((state) => state.analytics);

  useEffect(() => {
    dispatch(fetchAnalytics());
  }, [dispatch]);

  const metrics = [
    { title: 'Total Projects', value: analyticsMetrics.totalProjects?.toString() || '0', icon: Layers, color: 'bg-indigo-500', trendValue: '0' },
    { title: 'Active Projects', value: analyticsMetrics.activeProjects?.toString() || '0', icon: CheckSquare, color: 'bg-emerald-500', trendValue: '0' },
    { title: 'Recent Deadlines', value: analyticsMetrics.recentDeadlines?.toString() || '0', icon: Clock, color: 'bg-amber-500', trendValue: '0' },
    { title: 'Issues', value: analyticsMetrics.issues?.toString() || '0', icon: AlertCircle, color: 'bg-rose-500', trendValue: '0' },
  ];

  return (
    <div className="flex bg-slate-50 min-h-screen text-slate-900 font-sans">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar />
        <main className="p-8 space-y-8 overflow-y-auto">
          {/* Header Section */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-indigo-600 font-bold uppercase tracking-[0.2em] text-[10px] mb-2">Workspace / Overview</p>
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Project Dashboard</h1>
            </div>
          </div>

          {/* Project Overview Card */}
          <ProjectOverview />

          {/* Key Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {metrics.map((metric, idx) => (
              <MetricCard key={idx} {...metric} />
            ))}
          </div>

          {/* Visualization Section */}
          <TaskCharts />

          {/* Bottom Grid: Team and Activity */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-1">
              <TeamSection />
            </div>
            <div className="xl:col-span-2">
              <ActivityTimeline />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
