import { STATUS_LABELS } from "../../lib/labels";
import { TASK_STATUSES, type Task, type TaskStatus } from "../../types/task";
import TaskCard from "./TaskCard";

interface TaskBoardProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onStatusChange: (id: string, status: TaskStatus) => void;
}

// Desktop Kanban: one column per status.
export default function TaskBoard({ tasks, onEdit, onStatusChange }: TaskBoardProps) {
  return (
    <div className="grid grid-cols-5 gap-3">
      {TASK_STATUSES.map((status) => {
        const columnTasks = tasks.filter((task) => task.status === status);
        return (
          <section
            key={status}
            aria-label={STATUS_LABELS[status]}
            className="flex min-w-0 flex-col gap-3 rounded-xl bg-stone-100/70 p-2"
          >
            <h2 className="px-1 text-sm font-medium text-stone-600">
              {STATUS_LABELS[status]}{" "}
              <span className="text-stone-400">{columnTasks.length}</span>
            </h2>
            {columnTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={onEdit}
                onStatusChange={onStatusChange}
              />
            ))}
          </section>
        );
      })}
    </div>
  );
}
