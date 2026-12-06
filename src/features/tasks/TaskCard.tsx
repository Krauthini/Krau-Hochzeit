import { useAppData } from "../../app/appData";
import { CATEGORY_LABELS, STATUS_LABELS } from "../../lib/labels";
import { ownerLabel } from "../../lib/members";
import { TASK_STATUSES, type Task, type TaskStatus } from "../../types/task";
import { daysUntil, formatDate } from "../../utils/format";

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onStatusChange: (id: string, status: TaskStatus) => void;
}

export default function TaskCard({ task, onEdit, onStatusChange }: TaskCardProps) {
  const { members } = useAppData();
  const overdue =
    task.status !== "done" &&
    task.due_date !== null &&
    daysUntil(task.due_date) < 0;

  return (
    <article className="rounded-xl border border-stone-200 bg-white p-3 shadow-sm">
      <div className="flex items-start gap-2">
        {task.priority === "high" && (
          <span
            className="mt-2 h-2 w-2 shrink-0 rounded-full bg-rose-600"
            title="Hohe Priorität"
            aria-hidden="true"
          />
        )}
        <button
          type="button"
          onClick={() => onEdit(task)}
          className="min-w-0 break-words text-left font-medium hover:underline"
        >
          {task.title}
        </button>
      </div>

      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-stone-500">
        <span>{ownerLabel(task.owner_id, members)}</span>
        {task.category && <span>{CATEGORY_LABELS[task.category]}</span>}
        {task.due_date && (
          <span className={overdue ? "font-medium text-rose-700" : undefined}>
            {formatDate(task.due_date)}
          </span>
        )}
      </div>

      <select
        aria-label={`Status von ${task.title}`}
        value={task.status}
        onChange={(event) =>
          onStatusChange(task.id, event.target.value as TaskStatus)
        }
        className="mt-3 w-full rounded-lg border border-stone-300 bg-white px-2 py-1.5 text-sm"
      >
        {TASK_STATUSES.map((status) => (
          <option key={status} value={status}>
            {STATUS_LABELS[status]}
          </option>
        ))}
      </select>
    </article>
  );
}
