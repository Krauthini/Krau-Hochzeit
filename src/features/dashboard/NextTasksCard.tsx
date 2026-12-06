import { Link } from "react-router";
import { CATEGORY_LABELS, OWNER_LABELS, STATUS_LABELS } from "../../lib/labels";
import type { Task } from "../../types/task";
import { formatDate } from "../../utils/format";

interface NextTasksCardProps {
  tasks: Task[];
}

export default function NextTasksCard({ tasks }: NextTasksCardProps) {
  return (
    <section className="rounded-2xl border border-stone-200 bg-white p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-serif text-lg">Als Nächstes</h2>
        <Link to="/tasks" className="text-sm text-accent hover:underline">
          Alle Aufgaben
        </Link>
      </div>
      {tasks.length === 0 ? (
        <p className="text-sm text-stone-500">Keine offenen Aufgaben.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-stone-100">
          {tasks.map((task) => (
            <li key={task.id} className="py-2.5">
              <p className="font-medium">{task.title}</p>
              <p className="text-xs text-stone-500">
                {[
                  STATUS_LABELS[task.status],
                  OWNER_LABELS[task.owner],
                  task.category && CATEGORY_LABELS[task.category],
                  task.due_date && formatDate(task.due_date),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
