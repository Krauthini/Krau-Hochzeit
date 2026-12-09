import { useAppData } from "../../app/appData";
import { ownerLabel } from "../../lib/members";
import type { Guest, RsvpStatus } from "../../types/guest";
import { guestName, headcount } from "./guestStats";
import RsvpSelect from "./RsvpSelect";

interface GuestTableProps {
  guests: Guest[];
  onEdit: (guest: Guest) => void;
  onRsvpChange: (id: string, status: RsvpStatus) => void;
}

// Desktop view: one row per guest.
export default function GuestTable({ guests, onEdit, onRsvpChange }: GuestTableProps) {
  const { members } = useAppData();
  return (
    <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-stone-200 text-stone-500">
          <tr>
            <th className="px-4 py-3 font-medium">Name</th>
            <th className="px-4 py-3 font-medium">Von</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Personen</th>
            <th className="px-4 py-3 font-medium">Ernährung</th>
            <th className="px-4 py-3 font-medium">Tags</th>
          </tr>
        </thead>
        <tbody>
          {guests.map((guest) => {
            const name = guestName(guest);
            return (
              <tr key={guest.id} className="border-b border-stone-100 last:border-0">
                <td className="px-4 py-3">
                  <button type="button" onClick={() => onEdit(guest)} className="font-medium hover:underline">
                    {name}
                  </button>
                  {guest.plus_one && <span className="ml-2 text-xs text-stone-500">+ Begleitung</span>}
                  {guest.children > 0 && (
                    <span className="ml-2 text-xs text-stone-500">
                      {guest.children} {guest.children === 1 ? "Kind" : "Kinder"}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-stone-600">{ownerLabel(guest.owner_id, members)}</td>
                <td className="min-w-44 px-4 py-2">
                  <RsvpSelect
                    guestName={name}
                    value={guest.rsvp_status}
                    onChange={(status) => onRsvpChange(guest.id, status)}
                  />
                </td>
                <td className="px-4 py-3">{headcount(guest)}</td>
                <td className="px-4 py-3 text-stone-600">{guest.dietary_requirements || "–"}</td>
                <td className="px-4 py-3 text-stone-600">{guest.tags.join(", ") || "–"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
