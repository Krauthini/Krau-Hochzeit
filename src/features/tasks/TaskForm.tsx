import { useState, type FormEvent } from "react";
import Button from "../../components/Button";
import Field, { inputClass } from "../../components/Field";
import { useAppData } from "../../app/appData";
import {
  CATEGORY_LABELS,
  PRIORITY_LABELS,
  STATUS_LABELS,
} from "../../lib/labels";
import { BOTH_LABEL, memberName } from "../../lib/members";
import {
  TASK_CATEGORIES,
  TASK_PRIORITIES,
  TASK_STATUSES,
  type Task,
  type TaskCategory,
  type TaskInput,
  type TaskPriority,
  type TaskStatus,
} from "../../types/task";

interface TaskFormProps {
  initial?: Task;
  onSave: (input: TaskInput) => void;
  onDelete?: () => void;
  onCancel: () => void;
}

export default function TaskForm({ initial, onSave, onDelete, onCancel }: TaskFormProps) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const { members } = useAppData();
  // "" in the select means both partners (owner_id null).
  const [ownerId, setOwnerId] = useState<string>(initial?.owner_id ?? "");
  const [category, setCategory] = useState<TaskCategory | "">(initial?.category ?? "");
  const [status, setStatus] = useState<TaskStatus>(initial?.status ?? "open");
  const [priority, setPriority] = useState<TaskPriority>(initial?.priority ?? "normal");
  const [dueDate, setDueDate] = useState(initial?.due_date ?? "");
  const [notes, setNotes] = useState(initial?.notes ?? "");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return; // "required" does not catch whitespace-only input

    onSave({
      title: trimmedTitle,
      owner_id: ownerId || null,
      category: category || null,
      status,
      priority,
      due_date: dueDate || null,
      notes: notes.trim(),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Field label="Titel">
        <input
          className={inputClass}
          required
          autoFocus
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Verantwortlich">
          <select className={inputClass} value={ownerId} onChange={(e) => setOwnerId(e.target.value)}>
            <option value="">{BOTH_LABEL}</option>
            {members.map((member) => (
              <option key={member.user_id} value={member.user_id}>
                {memberName(member)}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Status">
          <select className={inputClass} value={status} onChange={(e) => setStatus(e.target.value as TaskStatus)}>
            {TASK_STATUSES.map((value) => (
              <option key={value} value={value}>
                {STATUS_LABELS[value]}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Fällig am">
          <input
            type="date"
            className={inputClass}
            value={dueDate}
            onChange={(event) => setDueDate(event.target.value)}
          />
        </Field>
        <Field label="Priorität">
          <select className={inputClass} value={priority} onChange={(e) => setPriority(e.target.value as TaskPriority)}>
            {TASK_PRIORITIES.map((value) => (
              <option key={value} value={value}>
                {PRIORITY_LABELS[value]}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Kategorie">
        <select className={inputClass} value={category} onChange={(e) => setCategory(e.target.value as TaskCategory | "")}>
          <option value="">Keine Kategorie</option>
          {TASK_CATEGORIES.map((value) => (
            <option key={value} value={value}>
              {CATEGORY_LABELS[value]}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Notizen">
        <textarea
          className={`${inputClass} min-h-24`}
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
        />
      </Field>

      <div className="mt-2 flex items-center justify-between gap-2">
        {onDelete ? (
          <Button variant="danger" onClick={onDelete}>
            Löschen
          </Button>
        ) : (
          <span />
        )}
        <div className="flex gap-2">
          <Button variant="secondary" onClick={onCancel}>
            Abbrechen
          </Button>
          <Button type="submit">Speichern</Button>
        </div>
      </div>
    </form>
  );
}
