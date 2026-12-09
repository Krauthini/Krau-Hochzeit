import { useState } from "react";
import { useAppData } from "../../app/appData";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import EmptyState from "../../components/EmptyState";
import Field, { inputClass } from "../../components/Field";
import PageHeader from "../../components/PageHeader";
import { OPINION_ICONS, OPINION_LABELS, VENDOR_TYPE_LABELS } from "../../lib/labels";
import { useAuth } from "../auth/authContext";
import {
  OPINIONS,
  VENDOR_TYPES,
  type OpinionDraft,
  type Vendor,
  type VendorInput,
  type VendorStatus,
  type VendorType,
} from "../../types/vendor";
import VendorCard from "./VendorCard";
import VendorForm from "./VendorForm";
import { filterVendors, type PartnerReviewFilter, type VendorRatingFilter } from "./vendorFilters";

export default function VendorsPage() {
  const { vendors, vendorActions, vendorOpinions, opinionActions, members } = useAppData();
  const { userId } = useAuth();
  // "new" opens an empty form, a vendor opens it for editing, null is closed.
  const [editing, setEditing] = useState<Vendor | "new" | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Vendor | null>(null);
  const [typeFilter, setTypeFilter] = useState<VendorType | "all">("all");
  const [ratingFilter, setRatingFilter] = useState<VendorRatingFilter>("all");
  const [partnerReviewFilter, setPartnerReviewFilter] = useState<PartnerReviewFilter>("all");

  function myOpinionOn(vendorId: string) {
    return vendorOpinions.find((item) => item.vendor_id === vendorId && item.user_id === userId);
  }

  function saveVendor(input: VendorInput, draft: OpinionDraft) {
    if (!editing) return;
    const vendorId =
      editing === "new" ? vendorActions.add({ ...input, needs_partner_review: false }) : editing.id;
    if (editing !== "new") vendorActions.update(editing.id, input);

    // Everyone only ever writes their own opinion row. An empty one is removed.
    const existing = myOpinionOn(vendorId);
    const isEmpty = draft.opinion === null && draft.rating === null && draft.notes === "";
    if (existing && isEmpty) opinionActions.remove(existing.id);
    else if (existing) opinionActions.update(existing.id, draft);
    else if (!isEmpty && userId) opinionActions.add({ vendor_id: vendorId, user_id: userId, ...draft });
    setEditing(null);
  }

  function changeStatus(id: string, status: VendorStatus) {
    vendorActions.update(id, { status });
  }

  function changePartnerReview(id: string, needsReview: boolean) {
    vendorActions.update(id, { needs_partner_review: needsReview });
  }

  function removeVendor(id: string) {
    vendorActions.remove(id);
  }

  // Deleting a vendor always asks first (AGENTS.md section 29).
  function requestDelete(vendor: Vendor) {
    setEditing(null);
    setPendingDelete(vendor);
  }

  const isEditingExisting = editing !== null && editing !== "new";
  const sorted = [...vendors].sort((a, b) => a.name.localeCompare(b.name, "de"));
  const typesInUse = VENDOR_TYPES.filter((type) => vendors.some((vendor) => vendor.vendor_type === type));
  // If the last vendor of the selected type is deleted, fall back to "all".
  const activeFilter: VendorType | "all" =
    typeFilter !== "all" && typesInUse.includes(typeFilter) ? typeFilter : "all";
  const visible = filterVendors(sorted, vendorOpinions, {
    type: activeFilter,
    rating: ratingFilter,
    partnerReview: partnerReviewFilter,
  });

  return (
    <>
      <PageHeader
        title="Locations & Dienstleister"
        action={vendors.length > 0 && <Button onClick={() => setEditing("new")}>Neuer Eintrag</Button>}
      />

      {vendors.length === 0 ? (
        <EmptyState
          title="Noch keine Locations oder Dienstleister gespeichert"
          description="Lege Locations, Fotografen, Floristen und weitere Anbieter an, um Angebote zu vergleichen."
          action={<Button onClick={() => setEditing("new")}>Ersten Eintrag anlegen</Button>}
        />
      ) : (
        <>
          <div className="mb-4 grid gap-3 sm:grid-cols-2">
            <Field label="Bewertung">
              <select
                className={inputClass}
                value={ratingFilter}
                onChange={(event) => setRatingFilter(event.target.value as VendorRatingFilter)}
              >
                <option value="all">Alle Bewertungen</option>
                <optgroup label="Meinung">
                  {OPINIONS.map((opinion) => (
                    <option key={opinion} value={opinion}>
                      {OPINION_ICONS[opinion]} {OPINION_LABELS[opinion]}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Sterne">
                  {[1, 2, 3, 4, 5].map((rating) => (
                    <option key={rating} value={`stars-${rating}`}>
                      {"★".repeat(rating)} ({rating})
                    </option>
                  ))}
                </optgroup>
                <option value="unrated">Noch nicht bewertet</option>
              </select>
            </Field>
            <Field label="Partner-Markierung">
              <select
                className={inputClass}
                value={partnerReviewFilter}
                onChange={(event) => setPartnerReviewFilter(event.target.value as PartnerReviewFilter)}
              >
                <option value="all">Alle Einträge</option>
                <option value="marked">Zur gemeinsamen Ansicht markiert</option>
              </select>
            </Field>
          </div>

          <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
            {(["all", ...typesInUse] as const).map((value) => {
              const active = activeFilter === value;
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setTypeFilter(value)}
                  aria-pressed={active}
                  className={`shrink-0 rounded-full border px-3 py-1 text-sm ${
                    active ? "border-accent bg-accent text-white" : "border-stone-300 bg-white text-stone-600"
                  }`}
                >
                  {value === "all" ? "Alle" : VENDOR_TYPE_LABELS[value]}
                </button>
              );
            })}
          </div>

          {visible.length > 0 ? (
            <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-3">
              {visible.map((vendor) => (
                <VendorCard
                  key={vendor.id}
                  vendor={vendor}
                  opinions={vendorOpinions.filter((item) => item.vendor_id === vendor.id)}
                  members={members}
                  onEdit={(item) => setEditing(item)}
                  onStatusChange={changeStatus}
                  onPartnerReviewChange={changePartnerReview}
                />
              ))}
            </div>
          ) : (
            <EmptyState
              title="Keine passenden Einträge"
              description="Passe die Filter an, um weitere Locations und Dienstleister zu sehen."
              action={
                <Button
                  variant="secondary"
                  onClick={() => {
                    setTypeFilter("all");
                    setRatingFilter("all");
                    setPartnerReviewFilter("all");
                  }}
                >
                  Filter zurücksetzen
                </Button>
              }
            />
          )}
        </>
      )}

      <Dialog
        open={editing !== null}
        title={isEditingExisting ? "Eintrag bearbeiten" : "Neuer Eintrag"}
        onClose={() => setEditing(null)}
      >
        {editing !== null && (
          <VendorForm
            key={editing === "new" ? "new" : editing.id}
            initial={editing === "new" ? undefined : editing}
            myOpinion={editing === "new" ? undefined : myOpinionOn(editing.id)}
            onSave={saveVendor}
            onDelete={editing === "new" ? undefined : () => requestDelete(editing)}
            onCancel={() => setEditing(null)}
          />
        )}
      </Dialog>

      <Dialog open={pendingDelete !== null} title="Eintrag löschen?" onClose={() => setPendingDelete(null)}>
        <p className="text-stone-600">
          {pendingDelete ? `„${pendingDelete.name}“ wird aus der Übersicht entfernt.` : ""}
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setPendingDelete(null)}>
            Abbrechen
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              if (pendingDelete) removeVendor(pendingDelete.id);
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
