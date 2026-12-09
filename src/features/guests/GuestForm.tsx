import { useState, type FormEvent } from "react";
import { useAppData } from "../../app/appData";
import Button from "../../components/Button";
import Field, { inputClass } from "../../components/Field";
import { RSVP_LABELS } from "../../lib/labels";
import { BOTH_LABEL, memberName } from "../../lib/members";
import { RSVP_STATUSES, type Guest, type GuestInput, type RsvpStatus } from "../../types/guest";
import { getGuestTagSuggestions, normalizeGuestTags } from "./guestTags";

interface GuestFormProps {
  initial?: Guest;
  onSave: (input: GuestInput) => void;
  onDelete?: () => void;
  onCancel: () => void;
}

export default function GuestForm({ initial, onSave, onDelete, onCancel }: GuestFormProps) {
  const { members, guests } = useAppData();
  // "" in the select means both partners (owner_id null).
  const [ownerId, setOwnerId] = useState<string>(initial?.owner_id ?? "");
  const [firstName, setFirstName] = useState(initial?.first_name ?? "");
  const [lastName, setLastName] = useState(initial?.last_name ?? "");
  const [rsvpStatus, setRsvpStatus] = useState<RsvpStatus>(initial?.rsvp_status ?? "not_invited_yet");
  const [plusOne, setPlusOne] = useState(initial?.plus_one ?? false);
  const [children, setChildren] = useState(initial?.children ?? 0);
  const [dietary, setDietary] = useState(initial?.dietary_requirements ?? "");
  const [tags, setTags] = useState<string[]>(initial?.tags ?? []);
  const [tagInput, setTagInput] = useState("");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const tagSuggestions = getGuestTagSuggestions(guests).filter(
    (tag) =>
      !tags.some((selected) => selected.toLocaleLowerCase("de") === tag.toLocaleLowerCase("de")) &&
      tag.toLocaleLowerCase("de").includes(tagInput.trim().toLocaleLowerCase("de")),
  );

  function addTag(value: string) {
    const tag = value.trim().slice(0, 40);
    if (!tag) return;
    setTags((current) => normalizeGuestTags([...current, tag]));
    setTagInput("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedFirstName = firstName.trim();
    if (!trimmedFirstName) return; // "required" does not catch whitespace-only input

    onSave({
      owner_id: ownerId || null,
      first_name: trimmedFirstName,
      last_name: lastName.trim(),
      rsvp_status: rsvpStatus,
      plus_one: plusOne,
      children: Math.max(0, Math.floor(children)),
      dietary_requirements: dietary.trim(),
      tags: normalizeGuestTags(tags),
      notes: notes.trim(),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Field label="Von wem">
        <select className={inputClass} value={ownerId} onChange={(event) => setOwnerId(event.target.value)}>
          <option value="">{BOTH_LABEL}</option>
          {members.map((member) => (
            <option key={member.user_id} value={member.user_id}>
              {memberName(member)}
            </option>
          ))}
        </select>
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Vorname">
          <input
            className={inputClass}
            required
            autoFocus
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
          />
        </Field>
        <Field label="Nachname">
          <input className={inputClass} value={lastName} onChange={(event) => setLastName(event.target.value)} />
        </Field>
      </div>

      <Field label="Einladung / Antwort">
        <select
          className={inputClass}
          value={rsvpStatus}
          onChange={(event) => setRsvpStatus(event.target.value as RsvpStatus)}
        >
          {RSVP_STATUSES.map((status) => (
            <option key={status} value={status}>
              {RSVP_LABELS[status]}
            </option>
          ))}
        </select>
      </Field>

      <div className="grid grid-cols-2 items-end gap-4">
        <label className="flex items-center gap-2 pb-2 text-sm font-medium text-stone-700">
          <input
            type="checkbox"
            className="h-4 w-4 accent-accent"
            checked={plusOne}
            onChange={(event) => setPlusOne(event.target.checked)}
          />
          Begleitung (+1)
        </label>
        <Field label="Kinder">
          <input
            type="number"
            min={0}
            className={inputClass}
            value={children}
            onChange={(event) => setChildren(Number(event.target.value) || 0)}
          />
        </Field>
      </div>

      <Field label="Ernährung / Allergien">
        <input className={inputClass} value={dietary} onChange={(event) => setDietary(event.target.value)} />
      </Field>

      <div>
        <span className="mb-1.5 block text-sm font-medium text-stone-700">Tags</span>
        <div className="flex gap-2">
          <input
            className={inputClass}
            value={tagInput}
            maxLength={40}
            placeholder="z. B. Familie"
            onChange={(event) => setTagInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === ",") {
                event.preventDefault();
                addTag(tagInput);
              }
            }}
          />
          <Button variant="secondary" onClick={() => addTag(tagInput)} disabled={!tagInput.trim()}>
            Hinzufügen
          </Button>
        </div>
        {tags.length > 0 && (
          <ul className="mt-2 flex flex-wrap gap-2" aria-label="Ausgewählte Tags">
            {tags.map((tag) => (
              <li key={tag}>
                <button
                  type="button"
                  onClick={() => setTags((current) => current.filter((value) => value !== tag))}
                  className="rounded-full bg-stone-100 px-3 py-1 text-sm text-stone-700 hover:bg-stone-200"
                  aria-label={`${tag} entfernen`}
                >
                  {tag} ×
                </button>
              </li>
            ))}
          </ul>
        )}
        {tagSuggestions.length > 0 && (
          <div className="mt-3">
            <p className="mb-1.5 text-xs text-stone-500">Vorschläge aus euren Gästen</p>
            <ul className="flex flex-wrap gap-2">
              {tagSuggestions.map((tag) => (
                <li key={tag}>
                  <button
                    type="button"
                    onClick={() => addTag(tag)}
                    className="rounded-full border border-stone-300 px-3 py-1 text-sm text-stone-600 hover:bg-stone-100"
                  >
                    + {tag}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <Field label="Notizen">
        <textarea className={`${inputClass} min-h-24`} value={notes} onChange={(event) => setNotes(event.target.value)} />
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
