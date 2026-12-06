import {
  DndContext,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { GripVertical } from "lucide-react";
import type { ReactNode } from "react";
import { STATUS_LABELS } from "../../lib/labels";
import { TASK_STATUSES, type Task, type TaskStatus } from "../../types/task";
import TaskCard from "./TaskCard";

interface TaskBoardProps {
  tasks: Task[];
  onEdit: (task: Task) => void;
  onStatusChange: (id: string, status: TaskStatus) => void;
}

// Desktop Kanban: one column per status. Cards can be dragged between columns;
// the status dropdown on each card stays as the keyboard and touch alternative.
export default function TaskBoard({ tasks, onEdit, onStatusChange }: TaskBoardProps) {
  // Small distance threshold so clicks on the card still work.
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  function handleDragEnd(event: DragEndEvent) {
    const targetStatus = TASK_STATUSES.find((status) => status === String(event.over?.id));
    if (!targetStatus) return;

    const taskId = String(event.active.id);
    const task = tasks.find((candidate) => candidate.id === taskId);
    if (task && task.status !== targetStatus) {
      onStatusChange(taskId, targetStatus);
    }
  }

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      <div className="grid grid-cols-5 gap-3">
        {TASK_STATUSES.map((status) => (
          <BoardColumn key={status} status={status} count={tasks.filter((task) => task.status === status).length}>
            {tasks
              .filter((task) => task.status === status)
              .map((task) => (
                <DraggableCard
                  key={task.id}
                  task={task}
                  onEdit={onEdit}
                  onStatusChange={onStatusChange}
                />
              ))}
          </BoardColumn>
        ))}
      </div>
    </DndContext>
  );
}

interface BoardColumnProps {
  status: TaskStatus;
  count: number;
  children: ReactNode;
}

function BoardColumn({ status, count, children }: BoardColumnProps) {
  const { isOver, setNodeRef } = useDroppable({ id: status });

  return (
    <section
      ref={setNodeRef}
      aria-label={STATUS_LABELS[status]}
      className={`flex min-w-0 flex-col gap-3 rounded-xl p-2 transition-colors ${
        isOver ? "bg-accent/10 ring-2 ring-accent/30" : "bg-stone-100/70"
      }`}
    >
      <h2 className="px-1 text-sm font-medium text-stone-600">
        {STATUS_LABELS[status]} <span className="text-stone-400">{count}</span>
      </h2>
      {children}
    </section>
  );
}

interface DraggableCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onStatusChange: (id: string, status: TaskStatus) => void;
}

function DraggableCard({ task, onEdit, onStatusChange }: DraggableCardProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, isDragging } =
    useDraggable({ id: task.id });

  return (
    <div
      ref={setNodeRef}
      style={transform ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` } : undefined}
      className={`flex items-start gap-1 ${isDragging ? "relative z-10 opacity-80" : ""}`}
    >
      <button
        ref={setActivatorNodeRef}
        type="button"
        aria-label={`${task.title} verschieben`}
        className="mt-3 cursor-grab touch-none rounded p-0.5 text-stone-400 hover:text-stone-600"
        {...listeners}
        {...attributes}
      >
        <GripVertical size={16} aria-hidden="true" />
      </button>
      <div className="min-w-0 flex-1">
        <TaskCard task={task} onEdit={onEdit} onStatusChange={onStatusChange} />
      </div>
    </div>
  );
}
