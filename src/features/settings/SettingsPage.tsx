import { useState, type FormEvent } from "react";
import { useAppData } from "../../app/appData";
import Button from "../../components/Button";
import Field, { inputClass } from "../../components/Field";
import PageHeader from "../../components/PageHeader";
import { useAuth } from "../auth/authContext";
import AddMemberForm from "../weddings/AddMemberForm";

export default function SettingsPage() {
  const { wedding, saveWedding } = useAppData();
  const auth = useAuth();
  const [name, setName] = useState(wedding.name);
  const [date, setDate] = useState(wedding.date ?? "");
  const [region, setRegion] = useState(wedding.region);
  const [saved, setSaved] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaved(await saveWedding({ name: name.trim(), date: date || null, region: region.trim() }));
  }

  return (
    <>
      <PageHeader title="Einstellungen" />

      <section className="rounded-2xl border border-stone-200 bg-white p-6">
        <h2 className="mb-4 font-serif text-xl">Hochzeit</h2>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Field label="Name der Hochzeit">
            <input
              className={inputClass}
              placeholder="zum Beispiel der Name des Paares"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setSaved(false);
              }}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Datum">
              <input
                type="date"
                className={inputClass}
                value={date}
                onChange={(event) => {
                  setDate(event.target.value);
                  setSaved(false);
                }}
              />
            </Field>
            <Field label="Region">
              <input
                className={inputClass}
                placeholder="zum Beispiel Bayern"
                value={region}
                onChange={(event) => {
                  setRegion(event.target.value);
                  setSaved(false);
                }}
              />
            </Field>
          </div>
          <div className="flex items-center justify-end gap-3">
            {saved && <span className="text-sm text-stone-500">Gespeichert</span>}
            <Button type="submit">Speichern</Button>
          </div>
        </form>
      </section>

      <section className="mt-6 rounded-2xl border border-stone-200 bg-white p-6">
        <h2 className="mb-4 font-serif text-xl">Partner hinzufügen</h2>
        <AddMemberForm />
      </section>

      <section className="mt-6 rounded-2xl border border-stone-200 bg-white p-6">
        <h2 className="mb-2 font-serif text-xl">Konto</h2>
        <p className="mb-4 text-sm text-stone-600">
          Angemeldet als {auth.email ?? "–"}
          {auth.isAdmin && " (Admin)"}
        </p>
        <Button variant="secondary" onClick={auth.signOut}>
          Abmelden
        </Button>
      </section>
    </>
  );
}
