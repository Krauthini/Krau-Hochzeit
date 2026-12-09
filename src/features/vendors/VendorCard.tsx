import { formatEuro } from "../../utils/format";
import { OPINION_ICONS, OPINION_LABELS, VENDOR_STATUS_LABELS, VENDOR_TYPE_LABELS } from "../../lib/labels";
import { memberName } from "../../lib/members";
import type { WeddingMember } from "../../types/member";
import { VENDOR_STATUSES, type Vendor, type VendorOpinion, type VendorStatus } from "../../types/vendor";
import WebsitePreview from "./WebsitePreview";

interface VendorCardProps {
  vendor: Vendor;
  /** Opinions on this vendor, one per partner at most. */
  opinions: VendorOpinion[];
  members: WeddingMember[];
  onEdit: (vendor: Vendor) => void;
  onStatusChange: (id: string, status: VendorStatus) => void;
}

export default function VendorCard({ vendor, opinions, members, onEdit, onStatusChange }: VendorCardProps) {
  const place = [vendor.address, vendor.country].filter(Boolean).join(", ");
  const drive: string[] = [];
  if (vendor.drive_minutes !== null) drive.push(`${vendor.drive_minutes} Min.`);
  if (vendor.drive_km !== null) drive.push(`${vendor.drive_km.toLocaleString("de-DE")} km`);
  const costs: string[] = [];
  if (vendor.estimated_cost !== null) costs.push(`Schätzung ${formatEuro(vendor.estimated_cost)}`);
  if (vendor.quoted_cost !== null) costs.push(`Angebot ${formatEuro(vendor.quoted_cost)}`);

  return (
    <article className="relative flex flex-col gap-3 rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
      <button
        type="button"
        aria-label={`Eintrag „${vendor.name}“ bearbeiten`}
        onClick={() => onEdit(vendor)}
        className="absolute inset-0 z-0 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      />
      <div className="relative z-10 flex flex-col gap-3 pointer-events-none">
        <div>
          <p className="break-words font-medium">{vendor.name}</p>
          <p className="text-xs text-stone-500">{VENDOR_TYPE_LABELS[vendor.vendor_type]}</p>
        </div>

        {vendor.website && <WebsitePreview website={vendor.website} />}

        {(place || drive.length > 0) && (
          <p className="text-sm text-stone-600">
            {place}
            {place && drive.length > 0 && " · "}
            {drive.length > 0 && `Fahrt ${drive.join(" / ")}`}
          </p>
        )}

        {costs.length > 0 && <p className="text-sm text-stone-600">{costs.join(" · ")}</p>}

        {opinions.length > 0 && (
          <ul className="flex flex-col gap-1 text-sm text-stone-600">
            {opinions.map((item) => {
              const member = members.find((m) => m.user_id === item.user_id);
              return (
                <li key={item.id}>
                  <span className="font-medium">{member ? memberName(member) : "Unbekannt"}:</span>{" "}
                  {item.opinion && `${OPINION_ICONS[item.opinion]} ${OPINION_LABELS[item.opinion]}`}
                  {item.rating !== null && ` ${"★".repeat(item.rating)}`}
                  {item.notes && <span className="block text-xs text-stone-500">{item.notes}</span>}
                </li>
              );
            })}
          </ul>
        )}

        <select
          aria-label={`Status von ${vendor.name}`}
          value={vendor.status}
          onChange={(event) => onStatusChange(vendor.id, event.target.value as VendorStatus)}
          className="pointer-events-auto mt-auto w-full rounded-lg border border-stone-300 bg-white px-2 py-1.5 text-sm"
        >
          {VENDOR_STATUSES.map((status) => (
            <option key={status} value={status}>
              {VENDOR_STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </div>
    </article>
  );
}
