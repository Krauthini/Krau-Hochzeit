import { Eye, EyeOff } from "lucide-react";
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
  onPartnerReviewChange: (id: string, needsReview: boolean) => void;
}

export default function VendorCard({
  vendor,
  opinions,
  members,
  onEdit,
  onStatusChange,
  onPartnerReviewChange,
}: VendorCardProps) {
  const place = [vendor.address, vendor.country].filter(Boolean).join(", ");
  const drive: string[] = [];
  if (vendor.drive_minutes !== null) drive.push(`${vendor.drive_minutes} Min.`);
  if (vendor.drive_km !== null) drive.push(`${vendor.drive_km.toLocaleString("de-DE")} km`);
  const costs: string[] = [];
  if (vendor.estimated_cost !== null) costs.push(`Schätzung ${formatEuro(vendor.estimated_cost)}`);
  if (vendor.quoted_cost !== null) costs.push(`Angebot ${formatEuro(vendor.quoted_cost)}`);

  return (
    <article className="flex flex-col gap-3 rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
      <button
        type="button"
        onClick={() => onEdit(vendor)}
        className="flex flex-col gap-3 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        aria-label={`Eintrag „${vendor.name}“ bearbeiten`}
      >
        <span className="block">
          <span className="block break-words font-medium">{vendor.name}</span>
          <span className="block text-xs text-stone-500">{VENDOR_TYPE_LABELS[vendor.vendor_type]}</span>
          {vendor.needs_partner_review && (
            <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-900">
              <Eye size={14} aria-hidden="true" />
              Gemeinsam ansehen
            </span>
          )}
        </span>

        {(place || drive.length > 0) && (
          <span className="text-sm text-stone-600">
            {place}
            {place && drive.length > 0 && " · "}
            {drive.length > 0 && `Fahrt ${drive.join(" / ")}`}
          </span>
        )}

        {costs.length > 0 && <span className="text-sm text-stone-600">{costs.join(" · ")}</span>}

        {opinions.length > 0 && (
          <span className="flex flex-col gap-1 text-sm text-stone-600">
            {opinions.map((item) => {
              const member = members.find((m) => m.user_id === item.user_id);
              return (
                <span key={item.id}>
                  <span className="font-medium">{member ? memberName(member) : "Unbekannt"}:</span>{" "}
                  {item.opinion && `${OPINION_ICONS[item.opinion]} ${OPINION_LABELS[item.opinion]}`}
                  {item.rating !== null && ` ${"★".repeat(item.rating)}`}
                  {item.notes && <span className="block text-xs text-stone-500">{item.notes}</span>}
                </span>
              );
            })}
          </span>
        )}
      </button>

      {vendor.website && <WebsitePreview website={vendor.website} />}

      <button
        type="button"
        onClick={() => onPartnerReviewChange(vendor.id, !vendor.needs_partner_review)}
        aria-pressed={vendor.needs_partner_review}
        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-stone-300 px-3 py-2 text-sm text-stone-700 hover:bg-stone-50"
      >
        {vendor.needs_partner_review ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
        {vendor.needs_partner_review ? "Markierung entfernen" : "Partner soll sich das ansehen"}
      </button>

      <select
        aria-label={`Status von ${vendor.name}`}
        value={vendor.status}
        onChange={(event) => onStatusChange(vendor.id, event.target.value as VendorStatus)}
        className="mt-auto w-full rounded-lg border border-stone-300 bg-white px-2 py-1.5 text-sm"
      >
        {VENDOR_STATUSES.map((status) => (
          <option key={status} value={status}>
            {VENDOR_STATUS_LABELS[status]}
          </option>
        ))}
      </select>
    </article>
  );
}
