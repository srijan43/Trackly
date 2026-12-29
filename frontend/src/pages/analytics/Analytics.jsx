import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAnalytics } from '../../store/slices/analyticsSlice';
import MainLayout from '../../layouts/MainLayout';
import MetricStrip from '../../components/MetricStrip';
import WeeklyChart from '../../components/WeeklyChart';
import StageBreakdown from '../../components/StageBreakdown';

// The API names its slices by label, so match them to stage ids here
const STAGE_BY_NAME = { Completed: 'done', Review: 'review', 'In Progress': 'inprogress', 'To Do': 'todo' };

const Analytics = () => {
  const dispatch = useDispatch();
  const { metrics, distributionData, weeklyData, loading } = useSelector((state) => state.analytics);

  useEffect(() => {
    dispatch(fetchAnalytics());
  }, [dispatch]);

  if (loading && !distributionData.length) {
    return (
      <MainLayout>
        <div className="p-8 flex items-center justify-center h-[80vh]">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-lagoon border-t-transparent"></div>
        </div>
      </MainLayout>
    );
  }

  const shares = { todo: 0, inprogress: 0, review: 0, done: 0 };
  distributionData.forEach((item) => { shares[STAGE_BY_NAME[item.name]] = item.value; });

  return (
    <MainLayout>
      <div className="p-8 space-y-6 animate-rise">
        <div className="mb-8">
          <h1 className="text-3xl font-medium text-ink">Analytics</h1>
          <p className="mt-1 text-sm text-ink-2">Across every project you belong to</p>
        </div>

        <MetricStrip
          metrics={[
            { label: 'Projects', value: metrics.totalProjects },
            { label: 'Active', value: metrics.activeProjects },
            { label: 'Due in 7 days', value: metrics.recentDeadlines },
            { label: 'In review', value: metrics.issues },
          ]}
        />

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
          <div className="xl:col-span-2 min-w-0"><WeeklyChart data={weeklyData} height="h-80" /></div>
          <StageBreakdown shares={shares} />
        </div>
      </div>
    </MainLayout>
  );
};

export default Analytics;
