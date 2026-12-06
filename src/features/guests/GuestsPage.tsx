import { useState } from "react";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import EmptyState from "../../components/EmptyState";
import { inputClass } from "../../components/Field";
import PageHeader from "../../components/PageHeader";
import type { Guest, GuestInput, RsvpStatus } from "../../types/guest";
import GuestCard from "./GuestCard";
import GuestForm from "./GuestForm";
import GuestSummaryBar from "./GuestSummaryBar";
import GuestTable from "./GuestTable";
import { guestName, sortGuests, summarizeGuests } from "./guestStats";

// ponytail: state lives in memory only. Data is lost on reload until the
// Supabase layer replaces this state with server data.
export default function GuestsPage() {
  const [guests, setGuests] = useState<Guest[]>([]);
  // "new" opens an empty form, a guest opens it for editing, null is closed.
  const [editing, setEditing] = useState<Guest | "new" | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Guest | null>(null);
  const [query, setQuery] = useState("");

  function saveGuest(input: GuestInput) {
    if (editing === "new") {
      setGuests((prev) => [...prev, { id: crypto.randomUUID(), ...input }]);
    } else if (editing) {
      const id = editing.id;
      setGuests((prev) => prev.map((guest) => (guest.id === id ? { ...guest, ...input } : guest)));
    }
    setEditing(null);
  }

  function changeRsvp(id: string, rsvp_status: RsvpStatus) {
    setGuests((prev) => prev.map((guest) => (guest.id === id ? { ...guest, rsvp_status } : guest)));
  }

  function removeGuest(id: string) {
    setGuests((prev) => prev.filter((guest) => guest.id !== id));
  }

  // Deleting a guest always asks first (AGENTS.md section 29).
  function requestDelete(guest: Guest) {
    setEditing(null);
    setPendingDelete(guest);
  }

  const isEditingExisting = editing !== null && editing !== "new";
  const summary = summarizeGuests(guests);
  const needle = query.trim().toLowerCase();
  const visible = sortGuests(guests).filter((guest) => guestName(guest).toLowerCase().includes(needle));

  return (
    <>
      <PageHeader
        title="Gäste"
        action={guests.length > 0 && <Button onClick={() => setEditing("new")}>Neuer Gast</Button>}
      />

      {guests.length === 0 ? (
        <EmptyState
          title="Noch keine Gäste eingetragen"
          description="Trage den ersten Gast ein. Die Zählung für Zusagen, Absagen und Personen aktualisiert sich dann automatisch."
          action={<Button onClick={() => setEditing("new")}>Ersten Gast anlegen</Button>}
        />
      ) : (
        <>
          <GuestSummaryBar summary={summary} />

          <input
            type="search"
            aria-label="Gast suchen"
            placeholder="Gast suchen"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className={`${inputClass} mb-4`}
          />

          {visible.length === 0 ? (
            <p className="py-8 text-center text-stone-500">Kein Gast passt zur Suche.</p>
          ) : (
            <>
              <div className="flex flex-col gap-3 lg:hidden">
                {visible.map((guest) => (
                  <GuestCard
                    key={guest.id}
                    guest={guest}
                    onEdit={(item) => setEditing(item)}
                    onRsvpChange={changeRsvp}
                  />
                ))}
              </div>
              <div className="hidden lg:block">
                <GuestTable guests={visible} onEdit={(item) => setEditing(item)} onRsvpChange={changeRsvp} />
              </div>
            </>
          )}
        </>
      )}

      <Dialog
        open={editing !== null}
        title={isEditingExisting ? "Gast bearbeiten" : "Neuer Gast"}
        onClose={() => setEditing(null)}
      >
        {editing !== null && (
          <GuestForm
            key={editing === "new" ? "new" : editing.id}
            initial={editing === "new" ? undefined : editing}
            onSave={saveGuest}
            onDelete={editing === "new" ? undefined : () => requestDelete(editing)}
            onCancel={() => setEditing(null)}
          />
        )}
      </Dialog>

      <Dialog open={pendingDelete !== null} title="Gast löschen?" onClose={() => setPendingDelete(null)}>
        <p className="text-stone-600">
          {pendingDelete ? `${guestName(pendingDelete)} wird aus der Gästeliste entfernt.` : ""}
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setPendingDelete(null)}>
            Abbrechen
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              if (pendingDelete) removeGuest(pendingDelete.id);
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
