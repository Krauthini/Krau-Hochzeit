import { useState } from "react";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import EmptyState from "../../components/EmptyState";
import PageHeader from "../../components/PageHeader";
import type { Task, TaskInput, TaskStatus } from "../../types/task";
import TaskBoard from "./TaskBoard";
import TaskForm from "./TaskForm";
import TaskList from "./TaskList";

// ponytail: state lives in memory only. Data is lost on reload until the
// Supabase layer replaces this state with server data.
export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  // "new" opens an empty form, a task opens it for editing, null is closed.
  const [editing, setEditing] = useState<Task | "new" | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Task | null>(null);

  function saveTask(input: TaskInput) {
    if (editing === "new") {
      setTasks((prev) => [...prev, { id: crypto.randomUUID(), ...input }]);
    } else if (editing) {
      const id = editing.id;
      setTasks((prev) => prev.map((task) => (task.id === id ? { ...task, ...input } : task)));
    }
    setEditing(null);
  }

  function changeStatus(id: string, status: TaskStatus) {
    setTasks((prev) => prev.map((task) => (task.id === id ? { ...task, status } : task)));
  }

  function removeTask(id: string) {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  }

  // Tasks with notes need confirmation (AGENTS.md section 29). Empty ones go right away.
  function requestDelete(task: Task) {
    setEditing(null);
    if (task.notes) {
      setPendingDelete(task);
    } else {
      removeTask(task.id);
    }
  }

  const isEditingExisting = editing !== null && editing !== "new";

  return (
    <>
      <PageHeader
        title="Aufgaben"
        action={
          tasks.length > 0 && <Button onClick={() => setEditing("new")}>Neue Aufgabe</Button>
        }
      />

      {tasks.length === 0 ? (
        <EmptyState
          title="Noch keine Aufgaben"
          description="Lege die erste Aufgabe an. Du kannst Status, Verantwortliche und Fälligkeit später ändern."
          action={<Button onClick={() => setEditing("new")}>Erste Aufgabe anlegen</Button>}
        />
      ) : (
        <>
          <div className="lg:hidden">
            <TaskList tasks={tasks} onEdit={(task) => setEditing(task)} onStatusChange={changeStatus} />
          </div>
          <div className="hidden lg:block">
            <TaskBoard tasks={tasks} onEdit={(task) => setEditing(task)} onStatusChange={changeStatus} />
          </div>
        </>
      )}

      <Dialog
        open={editing !== null}
        title={isEditingExisting ? "Aufgabe bearbeiten" : "Neue Aufgabe"}
        onClose={() => setEditing(null)}
      >
        {editing !== null && (
          <TaskForm
            key={editing === "new" ? "new" : editing.id}
            initial={editing === "new" ? undefined : editing}
            onSave={saveTask}
            onDelete={editing === "new" ? undefined : () => requestDelete(editing)}
            onCancel={() => setEditing(null)}
          />
        )}
      </Dialog>

      <Dialog
        open={pendingDelete !== null}
        title="Aufgabe löschen?"
        onClose={() => setPendingDelete(null)}
      >
        <p className="text-stone-600">
          „{pendingDelete?.title}“ und die zugehörigen Notizen werden gelöscht.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setPendingDelete(null)}>
            Abbrechen
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              if (pendingDelete) removeTask(pendingDelete.id);
              setPendingDelete(null);
            }}
          >
            Löschen
          </Button>
        </div>
      </Dialog>
    </>
  );
}
