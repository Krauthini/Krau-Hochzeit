import { useState, type FormEvent } from "react";
import Button from "../../components/Button";
import Field, { inputClass } from "../../components/Field";
import { OPINION_ICONS, OPINION_LABELS, VENDOR_STATUS_LABELS, VENDOR_TYPE_LABELS } from "../../lib/labels";
import {
  OPINIONS,
  VENDOR_STATUSES,
  VENDOR_TYPES,
  type Opinion,
  type OpinionDraft,
  type Vendor,
  type VendorInput,
  type VendorOpinion,
  type VendorStatus,
  type VendorType,
} from "../../types/vendor";
import { toSafeWebsite } from "../../utils/url";

interface VendorFormProps {
  initial?: Vendor;
  /** The logged-in person's existing opinion on this entry. */
  myOpinion?: VendorOpinion;
  onSave: (input: VendorInput, opinion: OpinionDraft) => void;
  onDelete?: () => void;
  onCancel: () => void;
}

// Empty input means "no amount yet"; the browser already rejects negative numbers.
function toAmount(raw: string): number | null {
  return raw.trim() === "" ? null : Number(raw);
}

// Empty input means "not known"; the browser already rejects negative numbers.
function toNumberOrNull(raw: string): number | null {
  return raw.trim() === "" ? null : Number(raw);
}

export default function VendorForm({ initial, myOpinion, onSave, onDelete, onCancel }: VendorFormProps) {
  const [name, setName] = useState(initial?.name ?? "");
  const [vendorType, setVendorType] = useState<VendorType>(initial?.vendor_type ?? "venue");
  const [status, setStatus] = useState<VendorStatus>(initial?.status ?? "discovered");
  const [website, setWebsite] = useState(initial?.website ?? "");
  const [websiteError, setWebsiteError] = useState(false);
  const [estimated, setEstimated] = useState(initial?.estimated_cost?.toString() ?? "");
  const [quoted, setQuoted] = useState(initial?.quoted_cost?.toString() ?? "");
  const [notes, setNotes] = useState(initial?.notes ?? "");
  const [address, setAddress] = useState(initial?.address ?? "");
  const [country, setCountry] = useState(initial?.country ?? (initial ? "" : "Deutschland"));
  const [driveMinutes, setDriveMinutes] = useState(initial?.drive_minutes?.toString() ?? "");
  const [driveKm, setDriveKm] = useState(initial?.drive_km?.toString() ?? "");
  const [opinion, setOpinion] = useState<Opinion | "">(myOpinion?.opinion ?? "");
  const [rating, setRating] = useState(myOpinion?.rating?.toString() ?? "");
  const [opinionNotes, setOpinionNotes] = useState(myOpinion?.notes ?? "");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return; // "required" does not catch whitespace-only input

    const safeWebsite = website.trim() === "" ? null : toSafeWebsite(website);
    if (website.trim() !== "" && safeWebsite === null) {
      setWebsiteError(true);
      return;
    }

    onSave(
      {
        name: trimmedName,
        vendor_type: vendorType,
        status,
        website: safeWebsite,
        address: address.trim(),
        country: country.trim(),
        drive_minutes: toNumberOrNull(driveMinutes),
        drive_km: toNumberOrNull(driveKm),
        estimated_cost: toAmount(estimated),
        quoted_cost: toAmount(quoted),
        notes: notes.trim(),
      },
      { opinion: opinion === "" ? null : opinion, rating: toNumberOrNull(rating), notes: opinionNotes.trim() },
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Field label="Name">
        <input
          className={inputClass}
          required
          autoFocus
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </Field>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Art">
          <select className={inputClass} value={vendorType} onChange={(e) => setVendorType(e.target.value as VendorType)}>
            {VENDOR_TYPES.map((type) => (
              <option key={type} value={type}>
                {VENDOR_TYPE_LABELS[type]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Status">
          <select className={inputClass} value={status} onChange={(e) => setStatus(e.target.value as VendorStatus)}>
            {VENDOR_STATUSES.map((value) => (
              <option key={value} value={value}>
                {VENDOR_STATUS_LABELS[value]}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div>
        <Field label="Webseite">
          <input
            className={inputClass}
            inputMode="url"
            placeholder="www.beispiel.de"
            value={website}
            onChange={(event) => {
              setWebsite(event.target.value);
              setWebsiteError(false);
            }}
          />
        </Field>
        {websiteError && (
          <p className="mt-1 text-sm text-rose-700">
            Bitte gib eine gültige Webadresse ein, zum Beispiel www.beispiel.de.
          </p>
        )}
      </div>

      <Field label="Adresse">
        <input className={inputClass} value={address} onChange={(event) => setAddress(event.target.value)} />
      </Field>

      <div className="grid grid-cols-3 gap-4">
        <Field label="Land">
          <input className={inputClass} value={country} onChange={(event) => setCountry(event.target.value)} />
        </Field>
        <Field label="Fahrzeit (Min.)">
          <input
            type="number"
            min={0}
            step={1}
            className={inputClass}
            value={driveMinutes}
            onChange={(event) => setDriveMinutes(event.target.value)}
          />
        </Field>
        <Field label="Entfernung (km)">
          <input
            type="number"
            min={0}
            step="0.1"
            className={inputClass}
            value={driveKm}
            onChange={(event) => setDriveKm(event.target.value)}
          />
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Field label="Schätzung (€)">
          <input
            type="number"
            min={0}
            step="0.01"
            className={inputClass}
            value={estimated}
            onChange={(event) => setEstimated(event.target.value)}
          />
        </Field>
        <Field label="Angebot (€)">
          <input
            type="number"
            min={0}
            step="0.01"
            className={inputClass}
            value={quoted}
            onChange={(event) => setQuoted(event.target.value)}
          />
        </Field>
      </div>

      <Field label="Notizen">
        <textarea className={`${inputClass} min-h-24`} value={notes} onChange={(event) => setNotes(event.target.value)} />
      </Field>

      <fieldset className="flex flex-col gap-4 rounded-xl border border-stone-200 p-4">
        <legend className="px-1 text-sm font-medium text-stone-600">Deine Meinung</legend>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Gefällt mir?">
            <select className={inputClass} value={opinion} onChange={(e) => setOpinion(e.target.value as Opinion | "")}>
              <option value="">Keine Angabe</option>
              {OPINIONS.map((value) => (
                <option key={value} value={value}>
                  {OPINION_ICONS[value]} {OPINION_LABELS[value]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Bewertung">
            <select className={inputClass} value={rating} onChange={(e) => setRating(e.target.value)}>
              <option value="">Keine Angabe</option>
              {[1, 2, 3, 4, 5].map((value) => (
                <option key={value} value={value}>
                  {"★".repeat(value)} ({value})
                </option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Deine Notiz">
          <textarea
            className={`${inputClass} min-h-16`}
            value={opinionNotes}
            onChange={(event) => setOpinionNotes(event.target.value)}
          />
        </Field>
      </fieldset>

      <div className="mt-2 flex items-center justify-between gap-2">
        {onDelete ? (
          <Button variant="danger" onClick={onDelete}>
            Löschen
          </Button>
        ) : (
          <span />
        )}
        <div className="flex gap-2">
          <Button variant="secondary" onClick={onCancel}>
            Abbrechen
          </Button>
          <Button type="submit">Speichern</Button>
        </div>
      </div>
    </form>
  );
}
