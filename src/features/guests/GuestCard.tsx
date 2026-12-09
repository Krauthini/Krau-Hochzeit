import { useAppData } from "../../app/appData";
import { ownerLabel } from "../../lib/members";
import { headcount, guestName } from "./guestStats";
import RsvpSelect from "./RsvpSelect";
import type { Guest, RsvpStatus } from "../../types/guest";

interface GuestCardProps {
  guest: Guest;
  onEdit: (guest: Guest) => void;
  onRsvpChange: (id: string, status: RsvpStatus) => void;
}

// Mobile view of one guest row.
export default function GuestCard({ guest, onEdit, onRsvpChange }: GuestCardProps) {
  const { members } = useAppData();
  const name = guestName(guest);
  const details: string[] = [`${headcount(guest)} ${headcount(guest) === 1 ? "Person" : "Personen"}`];
  details.push(guest.owner_id === null ? "von beiden" : `von ${ownerLabel(guest.owner_id, members)}`);
  if (guest.plus_one) details.push("mit Begleitung");
  if (guest.children > 0) details.push(`${guest.children} ${guest.children === 1 ? "Kind" : "Kinder"}`);
  if (guest.dietary_requirements) details.push(guest.dietary_requirements);

  return (
    <article className="rounded-xl border border-stone-200 bg-white p-3 shadow-sm">
      <button
        type="button"
        onClick={() => onEdit(guest)}
        className="break-words text-left font-medium hover:underline"
      >
        {name}
      </button>
      <p className="mt-1 text-xs text-stone-500">{details.join(" · ")}</p>
      {guest.tags.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Tags">
          {guest.tags.map((tag) => (
            <li key={tag} className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs text-stone-600">
              {tag}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-3">
        <RsvpSelect
          guestName={name}
          value={guest.rsvp_status}
          onChange={(status) => onRsvpChange(guest.id, status)}
        />
      </div>
    </article>
  );
}
