// Tasks grouped by the day they last changed, for the past 7 days.
// Mirrors what /analytics returns, for a list of tasks already in the browser.
export const getWeeklyData = (tasks) => {
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - i));
    return { key: date.toDateString(), name: date.toLocaleDateString('en-US', { weekday: 'short' }), completed: 0, pending: 0 };
  });
  tasks.forEach((task) => {
    const day = days.find((d) => d.key === new Date(task.updatedAt).toDateString());
    if (day) day[task.status === 'Done' ? 'completed' : 'pending'] += 1;
  });
  return days;
};
