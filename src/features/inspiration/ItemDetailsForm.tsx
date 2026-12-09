import { useState, type FormEvent } from "react";
import Button from "../../components/Button";
import Field, { inputClass } from "../../components/Field";
import { toSafeWebsite } from "../../utils/url";
import type { ItemDetails } from "./types";

export default function ItemDetailsForm({ initial, busy, onSave, onCancel, children }: {
  initial?: ItemDetails;
  busy: boolean;
  onSave: (details: ItemDetails) => void;
  onCancel: () => void;
  children?: React.ReactNode;
}) {
  const [note, setNote] = useState(initial?.note ?? "");
  const [url, setUrl] = useState(initial?.source_url ?? "");
  const [invalid, setInvalid] = useState(false);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const safeUrl = url.trim() ? toSafeWebsite(url) : null;
    if (url.trim() && (!safeUrl || safeUrl.length > 2048)) {
      setInvalid(true);
      return;
    }
    onSave({ note: note.trim(), source_url: safeUrl });
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      {children}
      <Field label="Notiz (optional)">
        <textarea className={`${inputClass} min-h-20`} maxLength={5000} value={note} onChange={(event) => setNote(event.target.value)} />
      </Field>
      <Field label="Quellenlink (optional)">
        <input className={inputClass} inputMode="url" maxLength={2048} value={url} aria-invalid={invalid}
          onChange={(event) => { setUrl(event.target.value); setInvalid(false); }} />
      </Field>
      {invalid && <p role="alert" className="text-sm text-rose-700">Bitte gib eine gültige Webadresse ein.</p>}
      <div className="flex justify-end gap-2">
        <Button variant="secondary" disabled={busy} onClick={onCancel}>Abbrechen</Button>
        <Button type="submit" disabled={busy}>{busy ? "Bitte warten …" : "Speichern"}</Button>
      </div>
    </form>
  );
}
