import React from 'react';
import { Search, Plus } from 'lucide-react';
import Button from './ui/Button';

const TaskToolbar = ({ onSearch, onAddTaskClick, showAddButton = true }) => {
  return (
    <div className="flex flex-shrink-0 flex-wrap items-center gap-4 px-8 pt-8 pb-6">
      <h1 className="mr-auto text-3xl font-medium text-ink">Tasks</h1>
      <div className="relative w-full sm:w-72">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" size={16} />
        <input
          type="text"
          aria-label="Search tasks"
          placeholder="Search tasks"
          className="h-10 w-full rounded-lg border border-line-strong bg-surface pl-9 pr-3 text-sm text-ink outline-none transition-colors placeholder:text-ink-3 focus:border-lagoon focus:ring-3 focus:ring-lagoon/20"
          onChange={(e) => onSearch(e.target.value)}
        />
      </div>
      {showAddButton && (
        <Button onClick={onAddTaskClick}>
          <Plus size={16} className="mr-2" />
          New task
        </Button>
      )}
    </div>
  );
};

export default TaskToolbar;
