import { useState, type FormEvent } from "react";
import Button from "../../components/Button";
import Field, { inputClass } from "../../components/Field";
import { useAuth } from "../auth/authContext";
import { createWedding } from "./weddingApi";

interface CreateWeddingFormProps {
  /** Runs after the wedding exists but before it is opened, e.g. to leave the current page. */
  onCreated?: () => void;
}

export default function CreateWeddingForm({ onCreated }: CreateWeddingFormProps) {
  const { reloadWeddings } = useAuth();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const id = await createWedding(name);
      onCreated?.();
      await reloadWeddings(id);
    } catch (caught) {
      console.error("Wedding could not be created", caught);
      setError("Die Hochzeit konnte gerade nicht angelegt werden. Bitte versuche es erneut.");
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Field label="Name der Hochzeit">
        <input
          required
          autoFocus
          className={inputClass}
          placeholder="zum Beispiel der Name des Paares"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </Field>
      {error && <p className="text-sm text-rose-700">{error}</p>}
      <Button type="submit" disabled={busy || name.trim().length === 0}>
        {busy ? "Wird angelegt…" : "Hochzeit anlegen"}
      </Button>
    </form>
  );
}
