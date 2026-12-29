import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchTasks, selectTask, clearSelectedTask } from '../store/slices/taskSlice';
import {
  Search,
  Plus
} from 'lucide-react';
import { format } from 'date-fns';
import Button from './ui/Button';
import TaskDetailDrawer from './TaskDetailDrawer';
import AddTaskModal from './AddTaskModal';
import Avatar from './ui/Avatar';
import { getStage } from '../utils/stages';

const ProjectTasks = ({ projectId }) => {
  const dispatch = useDispatch();
  const { tasks: allTasks, loading, selectedTaskId } = useSelector((state) => state.tasks);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (projectId) {
      dispatch(fetchTasks(projectId));
    }
  }, [dispatch, projectId]);

  const projectTasks = Object.values(allTasks).filter(task =>
    task.project === projectId || task.project?._id === projectId
  );

  const filteredTasks = projectTasks.filter(task =>
    task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    task.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selectedTask = selectedTaskId ? allTasks[selectedTaskId] : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4 flex-1 max-w-xl">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-3" size={16} />
            <input
              type="text"
              placeholder="Search tasks"
              className="h-10 w-full rounded-lg border border-line-strong bg-surface pl-9 pr-3 text-sm outline-none transition-colors placeholder:text-ink-3 focus:border-lagoon focus:ring-3 focus:ring-lagoon/20"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        <Button onClick={() => setIsAddModalOpen(true)}>
          <Plus size={18} className="mr-2" />
          New task
        </Button>
      </div>

      <div className="bg-surface rounded-2xl border border-line overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-line">
                <th className="px-6 py-3 text-sm font-normal text-ink-3 w-40">Status</th>
                <th className="px-6 py-3 text-sm font-normal text-ink-3">Task</th>
                <th className="px-6 py-3 text-sm font-normal text-ink-3">Assignee</th>
                <th className="px-6 py-3 text-sm font-normal text-ink-3">Priority</th>
                <th className="px-6 py-3 text-sm font-normal text-ink-3">Due</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {loading && filteredTasks.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-20 text-center text-ink-3 font-medium">Loading tasks</td>
                </tr>
              ) : filteredTasks.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center gap-2">
                      <p className="text-ink-3 font-medium">No tasks here yet</p>
                      <Button variant="ghost" size="sm" onClick={() => setIsAddModalOpen(true)}>Create a task</Button>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredTasks.map((task) => (
                  <tr
                    key={task.id}
                    className="hover:bg-raised transition-colors cursor-pointer group"
                    onClick={() => dispatch(selectTask(task.id))}
                  >
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-2 whitespace-nowrap text-sm text-ink-2">
                        <span className={`h-2 w-2 rounded-full ${getStage(task.columnId).mark}`} />
                        {getStage(task.columnId).label}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <h4 className="text-sm font-medium text-ink mb-1 ">{task.title}</h4>
                        {task.description && (
                          <p className="text-sm text-ink-3 font-medium line-clamp-1">{task.description}</p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Avatar name={task.assignees?.[0]?.username} src={task.assignees?.[0]?.avatar} size="sm" />
                        <span className="text-sm text-ink-2">{task.assignees?.[0]?.username || 'Unassigned'}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-ink-2">{task.priority}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="whitespace-nowrap text-sm text-ink-2">{task.dueDate ? format(new Date(task.dueDate), 'd MMM yyyy') : 'No date'}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <TaskDetailDrawer
        task={selectedTask}
        isOpen={Boolean(selectedTaskId)}
        onClose={() => dispatch(clearSelectedTask())}
      />
      <AddTaskModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />
    </div>
  );
};

export default ProjectTasks;
