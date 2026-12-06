import { useState, type FormEvent } from "react";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import Field, { inputClass } from "../../components/Field";
import { INBOX_TYPE_LABELS } from "../../lib/labels";
import { INBOX_TYPES, type InboxType } from "../../types/inbox";
import { toSafeWebsite } from "../../utils/url";
import { useInbox } from "./InboxContext";

interface QuickAddDialogProps {
  open: boolean;
  onClose: () => void;
}

// Title is the only required field, so saving something takes seconds.
export default function QuickAddDialog({ open, onClose }: QuickAddDialogProps) {
  return (
    <Dialog open={open} title="Schnell erfassen" onClose={onClose}>
      {/* Remounted on every open, so the form always starts empty. */}
      {open && <QuickAddForm onDone={onClose} />}
    </Dialog>
  );
}

function QuickAddForm({ onDone }: { onDone: () => void }) {
  const { addItem } = useInbox();
  const [title, setTitle] = useState("");
  const [type, setType] = useState<InboxType>("idea");
  const [link, setLink] = useState("");
  const [linkError, setLinkError] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) return; // "required" does not catch whitespace-only input

    const url = link.trim() === "" ? null : toSafeWebsite(link);
    if (link.trim() !== "" && url === null) {
      setLinkError(true);
      return;
    }

    addItem({ title: trimmedTitle, type, url });
    onDone();
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Field label="Was möchtest du festhalten?">
        <input
          className={inputClass}
          required
          autoFocus
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
      </Field>

      <div>
        <span className="mb-1.5 block text-sm font-medium text-stone-700">Art</span>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Art">
          {INBOX_TYPES.map((value) => {
            const active = type === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                onClick={() => setType(value)}
                className={`rounded-full border px-3 py-1.5 text-sm ${
                  active ? "border-accent bg-accent text-white" : "border-stone-300 bg-white text-stone-600"
                }`}
              >
                {INBOX_TYPE_LABELS[value]}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <Field label="Link (optional)">
          <input
            className={inputClass}
            inputMode="url"
            placeholder="www.beispiel.de"
            value={link}
            onChange={(event) => {
              setLink(event.target.value);
              setLinkError(false);
            }}
          />
        </Field>
        {linkError && (
          <p className="mt-1 text-sm text-rose-700">Bitte gib eine gültige Webadresse ein oder lass das Feld leer.</p>
        )}
      </div>

      <div className="mt-2 flex justify-end gap-2">
        <Button variant="secondary" onClick={onDone}>
          Abbrechen
        </Button>
        <Button type="submit">Speichern</Button>
      </div>
    </form>
  );
}
