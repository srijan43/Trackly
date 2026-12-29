import { useSelector, useDispatch } from 'react-redux';
import { Droppable, Draggable } from '@hello-pangea/dnd';
import TaskCard from './TaskCard';
import { selectTask } from '../store/slices/taskSlice';
import { getStage } from '../utils/stages';

const PRIORITY_WEIGHT = { High: 0, Medium: 1, Low: 2 };
const FAR_FUTURE = new Date('2099-12-31').getTime();

/**
 * Sort tasks by:
 *   1. Priority — High → Medium → Low
 *   2. Due date — earliest first (tasks without a due date go last)
 */
function sortTasks(tasks) {
  return [...tasks].sort((a, b) => {
    const pa = PRIORITY_WEIGHT[a.priority] ?? 1;
    const pb = PRIORITY_WEIGHT[b.priority] ?? 1;
    if (pa !== pb) return pa - pb;

    const da = a.dueDate ? new Date(a.dueDate).getTime() : FAR_FUTURE;
    const db = b.dueDate ? new Date(b.dueDate).getTime() : FAR_FUTURE;
    return da - db;
  });
}

const TaskColumn = ({ column }) => {
  const dispatch = useDispatch();
  const { tasks: allTasks } = useSelector((state) => state.tasks);

  const rawTasks = column.taskIds.map((id) => allTasks[id]).filter(Boolean);
  const tasks = sortTasks(rawTasks);

  const stage = getStage(column.id);

  return (
    <section className="flex max-h-full w-[300px] flex-shrink-0 flex-col xl:w-auto xl:min-w-[260px] xl:flex-1">
      {/* The column sits on its stretch of the track */}
      <div className={`h-1.5 flex-shrink-0 rounded-full ${stage.mark}`} />
      <div className="flex flex-shrink-0 items-baseline gap-2 px-1 pb-3 pt-4">
        <h3 className="text-sm font-medium text-ink">{stage.label}</h3>
        <span className="text-sm text-ink-3">{tasks.length}</span>
      </div>

      {/* Sorted task list */}
      <Droppable droppableId={column.id}>
        {(provided, snapshot) => (
          <div
            {...provided.droppableProps}
            ref={provided.innerRef}
            className={`flex-1 overflow-y-auto min-h-[120px] rounded-xl transition-colors ${
              snapshot.isDraggingOver ? 'bg-raised' : ''
            }`}
          >
            {tasks.length === 0 && !snapshot.isDraggingOver && (
              <div className="flex h-24 select-none items-center justify-center rounded-xl border border-dashed border-line-strong text-sm text-ink-3">
                No tasks
              </div>
            )}
            {tasks.map((task, index) => (
              <Draggable key={task.id} draggableId={task.id} index={index}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    className={snapshot.isDragging ? 'z-50 rounded-xl shadow-float' : ''}
                  >
                    <TaskCard task={task} onClick={() => dispatch(selectTask(task.id))} />
                  </div>
                )}
              </Draggable>
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </section>
  );
};

export default TaskColumn;
