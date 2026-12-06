import { useState, type FormEvent } from "react";
import Button from "../../components/Button";
import Field, { inputClass } from "../../components/Field";
import { useAuth } from "../auth/authContext";
import { addWeddingMember } from "./weddingApi";

export default function AddMemberForm() {
  const { weddingId } = useAuth();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!weddingId) return;
    setBusy(true);
    setMessage(null);
    try {
      const added = await addWeddingMember(weddingId, email.trim());
      if (added) {
        setMessage({ text: "Die Person wurde hinzugefügt und kann sich jetzt anmelden.", ok: true });
        setEmail("");
      } else {
        setMessage({ text: "Für diese E-Mail-Adresse gibt es noch kein Konto.", ok: false });
      }
    } catch (caught) {
      console.error("Member could not be added", caught);
      setMessage({
        text: "Die Person konnte gerade nicht hinzugefügt werden. Nur Inhaber der Hochzeit dürfen das.",
        ok: false,
      });
    }
    setBusy(false);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Field label="E-Mail-Adresse der Person">
        <input
          type="email"
          required
          autoComplete="off"
          className={inputClass}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </Field>
      <p className="text-sm text-stone-500">
        Das Konto muss vorher im Supabase-Dashboard unter Authentication → Users angelegt werden.
      </p>
      {message && (
        <p className={`text-sm ${message.ok ? "text-emerald-700" : "text-rose-700"}`}>
          {message.text}
        </p>
      )}
      <div className="flex justify-end">
        <Button type="submit" disabled={busy}>
          {busy ? "Wird hinzugefügt…" : "Hinzufügen"}
        </Button>
      </div>
    </form>
  );
}
