// The four stages a task moves through. Colours follow the palette in index.css.
export const STAGES = [
  { id: 'todo', status: 'To Do', label: 'To do', mark: 'bg-todo', soft: 'bg-raised text-ink-2' },
  { id: 'inprogress', status: 'In Progress', label: 'In progress', mark: 'bg-marigold', soft: 'bg-marigold-soft text-marigold-ink' },
  { id: 'review', status: 'Review', label: 'Review', mark: 'bg-garnet', soft: 'bg-garnet-soft text-garnet-ink' },
  { id: 'done', status: 'Done', label: 'Done', mark: 'bg-lagoon', soft: 'bg-lagoon-soft text-lagoon-ink' },
];

export const getStage = (columnId) => STAGES.find((s) => s.id === columnId) || STAGES[0];

export const countStages = (tasks) => {
  const counts = { todo: 0, inprogress: 0, review: 0, done: 0 };
  tasks.forEach((task) => { counts[getStage(task.columnId).id] += 1; });
  return counts;
};

// Projects reuse the same meanings: running, waiting on someone, finished.
export const PROJECT_STATUSES = [
  { value: 'Active', label: 'Active', mark: 'bg-marigold' },
  { value: 'On Hold', label: 'On hold', mark: 'bg-todo' },
  { value: 'Review', label: 'Review', mark: 'bg-garnet' },
  { value: 'Completed', label: 'Completed', mark: 'bg-lagoon' },
  { value: 'Delayed', label: 'Delayed', mark: 'bg-garnet' },
];

export const getProjectStatus = (value) =>
  PROJECT_STATUSES.find((s) => s.value === value) || PROJECT_STATUSES[0];
