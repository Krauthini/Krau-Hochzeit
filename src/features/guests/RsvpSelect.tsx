import { RSVP_LABELS } from "../../lib/labels";
import { RSVP_STATUSES, type RsvpStatus } from "../../types/guest";

interface RsvpSelectProps {
  guestName: string;
  value: RsvpStatus;
  onChange: (status: RsvpStatus) => void;
}

export default function RsvpSelect({ guestName, value, onChange }: RsvpSelectProps) {
  return (
    <select
      aria-label={`RSVP von ${guestName}`}
      value={value}
      onChange={(event) => onChange(event.target.value as RsvpStatus)}
      className="w-full rounded-lg border border-stone-300 bg-white px-2 py-1.5 text-sm"
    >
      {RSVP_STATUSES.map((status) => (
        <option key={status} value={status}>
          {RSVP_LABELS[status]}
        </option>
      ))}
    </select>
  );
}
