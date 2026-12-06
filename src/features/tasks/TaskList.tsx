import { useState } from "react";
import { STATUS_LABELS } from "../../lib/labels";
import { TASK_STATUSES, type Task, type TaskStatus } from "../../types/task";
import TaskCard from "./TaskCard";

type Filter = TaskStatus | "all";

interface TaskListProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onStatusChange: (id: string, status: TaskStatus) => void;
}

// Mobile view: status chips filter the list.
export default function TaskList({ tasks, onEdit, onStatusChange }: TaskListProps) {
  const [filter, setFilter] = useState<Filter>("all");
  const visible = filter === "all" ? tasks : tasks.filter((task) => task.status === filter);

  const filters: Filter[] = ["all", ...TASK_STATUSES];

  return (
    <div className="flex flex-col gap-4">
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {filters.map((value) => {
          const active = filter === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              aria-pressed={active}
              className={`shrink-0 rounded-full border px-3 py-1 text-sm ${
                active
                  ? "border-accent bg-accent text-white"
                  : "border-stone-300 bg-white text-stone-600"
              }`}
            >
              {value === "all" ? "Alle" : STATUS_LABELS[value]}
            </button>
          );
        })}
      </div>

      {visible.length === 0 ? (
        <p className="py-8 text-center text-stone-500">Keine Aufgaben in diesem Status.</p>
      ) : (
        <div className="flex flex-col gap-3">
          {visible.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={onEdit}
              onStatusChange={onStatusChange}
            />
          ))}
        </div>
      )}
    </div>
  );
}
