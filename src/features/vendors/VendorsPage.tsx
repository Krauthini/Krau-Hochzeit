import { useState } from "react";
import Button from "../../components/Button";
import Dialog from "../../components/Dialog";
import EmptyState from "../../components/EmptyState";
import PageHeader from "../../components/PageHeader";
import { VENDOR_TYPE_LABELS } from "../../lib/labels";
import {
  VENDOR_TYPES,
  type Vendor,
  type VendorInput,
  type VendorStatus,
  type VendorType,
} from "../../types/vendor";
import VendorCard from "./VendorCard";
import VendorForm from "./VendorForm";

// ponytail: state lives in memory only. Data is lost on reload until the
// Supabase layer replaces this state with server data.
export default function VendorsPage() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  // "new" opens an empty form, a vendor opens it for editing, null is closed.
  const [editing, setEditing] = useState<Vendor | "new" | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Vendor | null>(null);
  const [typeFilter, setTypeFilter] = useState<VendorType | "all">("all");

  function saveVendor(input: VendorInput) {
    if (editing === "new") {
      setVendors((prev) => [...prev, { id: crypto.randomUUID(), ...input }]);
    } else if (editing) {
      const id = editing.id;
      setVendors((prev) => prev.map((vendor) => (vendor.id === id ? { ...vendor, ...input } : vendor)));
    }
    setEditing(null);
  }

  function changeStatus(id: string, status: VendorStatus) {
    setVendors((prev) => prev.map((vendor) => (vendor.id === id ? { ...vendor, status } : vendor)));
  }

  function removeVendor(id: string) {
    setVendors((prev) => prev.filter((vendor) => vendor.id !== id));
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
  const visible = activeFilter === "all" ? sorted : sorted.filter((vendor) => vendor.vendor_type === activeFilter);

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

          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {visible.map((vendor) => (
              <VendorCard
                key={vendor.id}
                vendor={vendor}
                onEdit={(item) => setEditing(item)}
                onStatusChange={changeStatus}
              />
            ))}
          </div>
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
