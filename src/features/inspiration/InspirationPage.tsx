import { useCallback, useEffect, useState, type FormEvent } from "react";
import Button from "../../components/Button";
import EmptyState from "../../components/EmptyState";
import Field, { inputClass } from "../../components/Field";
import PageHeader from "../../components/PageHeader";
import { toSafeWebsite } from "../../utils/url";
import { useAuth } from "../auth/authContext";
import { getPastedImages } from "./clipboard";
import { preparePhoto } from "./image";
import { createBoard, deleteBoard, deleteItem, fetchBoards, fetchItems, InspirationUploadError, renameBoard, updateItem, uploadItem, uploadReservedPhoto } from "./inspirationApi";
import ItemDetailsForm from "./ItemDetailsForm";
import Photo from "./Photo";
import SafeDialog from "./SafeDialog";
import type { InspirationBoard, InspirationItem, ItemDetails } from "./types";

const ERROR = "Das hat nicht geklappt. Bitte prüfe deine Verbindung und versuche es erneut.";
const ACCEPT = "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp,.heic,.heif";

/** Mount inside AuthProvider; navigation is intentionally left to the host application. */
export default function InspirationPage() {
  const { weddingId } = useAuth();
  return weddingId ? <Boards key={weddingId} weddingId={weddingId} /> : <p>Bitte wähle zuerst eine Hochzeit aus.</p>;
}

function Boards({ weddingId }: { weddingId: string }) {
  const [boards, setBoards] = useState<InspirationBoard[]>([]);
  const [selected, setSelected] = useState<InspirationBoard | null>(null);
  const [editing, setEditing] = useState<InspirationBoard | "new" | null>(null);
  const [deleting, setDeleting] = useState<InspirationBoard | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [galleryRevision, setGalleryRevision] = useState(0);

  const refresh = useCallback(async () => {
    try {
      const rows = await fetchBoards(weddingId);
      setBoards(rows);
      setSelected((previous) => previous ? rows.find((row) => row.id === previous.id) ?? null : null);
      setError(null);
    } catch {
      setError("Die Pinnwände konnten nicht geladen werden. Bitte aktualisiere die Ansicht.");
    } finally {
      setLoading(false);
    }
  }, [weddingId]);

  useEffect(() => {
    let active = true;
    fetchBoards(weddingId).then((rows) => {
      if (active) setBoards(rows);
    }).catch(() => {
      if (active) setError("Die Pinnwände konnten nicht geladen werden. Bitte aktualisiere die Ansicht.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [weddingId]);

  async function saveBoard(name: string) {
    setBusy(true);
    try {
      if (editing === "new") await createBoard(weddingId, name);
      else if (editing) await renameBoard(weddingId, editing.id, name);
      setEditing(null);
      await refresh();
    } catch {
      setError(ERROR);
    } finally {
      setBusy(false);
    }
  }

  async function removeBoard() {
    if (!deleting) return;
    setBusy(true);
    try {
      await deleteBoard(weddingId, deleting.id);
      setDeleting(null);
      setSelected(null);
      await refresh();
    } catch {
      setGalleryRevision((value) => value + 1);
      setError("Die Pinnwand konnte nicht vollständig gelöscht werden. Einige Fotos wurden möglicherweise bereits gelöscht. Die Galerie wird aktualisiert; prüfe den aktuellen Stand und versuche es erneut.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader title="Inspiration" action={<div className="flex flex-wrap gap-2">
        <Button variant="secondary" disabled={busy} onClick={() => void refresh()}>Aktualisieren</Button>
        <Button disabled={busy} onClick={() => setEditing("new")}>Pinnwand erstellen</Button>
      </div>} />
      {error && <p role="alert" className="mb-4 text-sm text-rose-700">{error}</p>}
      {loading ? <p>Wird geladen …</p> : boards.length === 0 ? (
        <EmptyState title="Noch keine Pinnwände" description="Sammelt eure Ideen gemeinsam auf einer Pinnwand."
          action={<Button onClick={() => setEditing("new")}>Pinnwand erstellen</Button>} />
      ) : (
        <ul className="mb-6 flex flex-wrap gap-2" aria-label="Pinnwände">
          {boards.map((board) => <li key={board.id}>
            <Button variant={selected?.id === board.id ? "primary" : "secondary"} disabled={busy} aria-pressed={selected?.id === board.id}
              onClick={() => setSelected(board)}>{board.name}</Button>
          </li>)}
        </ul>
      )}
      {selected && <Gallery key={`${selected.id}-${galleryRevision}`} weddingId={weddingId} board={selected} onBusyChange={setBusy}
        onRename={() => setEditing(selected)} onDelete={() => setDeleting(selected)} />}

      <SafeDialog busy={busy} open={editing !== null} title={editing === "new" ? "Pinnwand erstellen" : "Pinnwand umbenennen"}
        onClose={() => setEditing(null)}>
        {error && <p role="alert" className="mb-3 text-sm text-rose-700">{error}</p>}
        {editing && <BoardForm key={editing === "new" ? "new" : editing.id}
          initial={editing === "new" ? "" : editing.name} busy={busy} onSave={saveBoard} onCancel={() => setEditing(null)} />}
      </SafeDialog>
      <SafeDialog busy={busy} open={deleting !== null} title="Pinnwand löschen?" onClose={() => setDeleting(null)}>
        <p className="text-stone-600">„{deleting?.name}“ und alle zugehörigen Fotos werden unwiderruflich gelöscht. Bei einem Fehler können bereits einige Fotos gelöscht sein; die Pinnwand bleibt für einen erneuten Versuch erhalten.</p>
        {error && <p role="alert" className="mt-3 text-sm text-rose-700">{error}</p>}
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="secondary" disabled={busy} onClick={() => setDeleting(null)}>Abbrechen</Button>
          <Button variant="danger" disabled={busy} onClick={() => void removeBoard()}>{busy ? "Wird gelöscht …" : "Löschen"}</Button>
        </div>
      </SafeDialog>
    </>
  );
}

function BoardForm({ initial, busy, onSave, onCancel }: { initial: string; busy: boolean; onSave: (name: string) => void; onCancel: () => void }) {
  const [name, setName] = useState(initial);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (name.trim()) onSave(name.trim());
  }
  return <form onSubmit={submit} className="flex flex-col gap-4">
    <Field label="Name"><input className={inputClass} required maxLength={120} autoFocus value={name} onChange={(event) => setName(event.target.value)} /></Field>
    <div className="flex justify-end gap-2">
      <Button variant="secondary" disabled={busy} onClick={onCancel}>Abbrechen</Button>
      <Button type="submit" disabled={busy || !name.trim()}>Speichern</Button>
    </div>
  </form>;
}

function Gallery({ weddingId, board, onRename, onDelete, onBusyChange }: { weddingId: string; board: InspirationBoard; onRename: () => void; onDelete: () => void; onBusyChange: (busy: boolean) => void }) {
  const [items, setItems] = useState<InspirationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [viewing, setViewing] = useState<InspirationItem | null>(null);
  const [editing, setEditing] = useState<InspirationItem | null>(null);
  const [deleting, setDeleting] = useState<InspirationItem | null>(null);

  function setWorking(value: boolean) {
    setBusy(value);
    onBusyChange(value);
  }

  const refresh = useCallback(async () => {
    try {
      const rows = await fetchItems(weddingId, board.id);
      setItems(rows);
      setRevision((value) => value + 1);
      setError(null);
    } catch {
      setError("Die Fotos konnten nicht geladen werden. Bitte aktualisiere die Ansicht.");
    } finally {
      setLoading(false);
    }
  }, [weddingId, board.id]);
  useEffect(() => {
    let active = true;
    fetchItems(weddingId, board.id).then((rows) => {
      if (active) setItems(rows);
    }).catch(() => {
      if (active) setError("Die Fotos konnten nicht geladen werden. Bitte aktualisiere die Ansicht.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [weddingId, board.id]);

  async function upload(details: ItemDetails) {
    if (!files.length) { setError("Bitte wähle mindestens ein Foto aus."); return; }
    setWorking(true);
    const failures: string[] = [];
    let hasReservedUploadFailure = false;
    for (const file of files) {
      let photo: Blob;
      try {
        photo = await preparePhoto(file);
      } catch (caught) {
        failures.push(`${file.name}: ${caught instanceof Error ? caught.message : "Das Foto konnte nicht verarbeitet werden."}`);
        continue;
      }
      try {
        await uploadItem(weddingId, board.id, photo, details);
      } catch (caught) {
        if (caught instanceof InspirationUploadError && caught.stage === "upload") {
          hasReservedUploadFailure = true;
          failures.push(`${file.name}: Supabase hat den Bild-Upload abgelehnt. Prüfe den privaten „inspiration“-Bucket, seine Upload-Richtlinie und die 5-MB-Grenze.`);
        } else {
          failures.push(`${file.name}: Der Eintrag konnte nicht angelegt werden. Prüfe deine Mitgliedschaft bei der ausgewählten Hochzeit und die Verbindung.`);
        }
      }
    }
    setFiles([]);
    setUploading(false);
    await refresh();
    if (failures.length) {
      const retryHelp = hasReservedUploadFailure
        ? "Der unvollständige Eintrag bleibt sichtbar; öffne ihn, um den Upload erneut zu versuchen oder ihn zu löschen."
        : "";
      setError(`${failures.join(" ")} ${retryHelp}`);
    }
    setWorking(false);
  }

  async function save(details: ItemDetails) {
    if (!editing) return;
    setWorking(true);
    try {
      await updateItem(weddingId, editing.id, details);
      setEditing(null);
      await refresh();
    } catch { setError(ERROR); } finally { setWorking(false); }
  }

  async function remove() {
    if (!deleting) return;
    setWorking(true);
    try {
      await deleteItem(weddingId, deleting);
      setDeleting(null);
      setViewing(null);
      await refresh();
    } catch {
      setError("Das Foto konnte nicht vollständig gelöscht werden. Der Eintrag bleibt erhalten; bitte versuche es erneut.");
    } finally { setWorking(false); }
  }

  async function retry(item: InspirationItem, file: File) {
    setWorking(true);
    try {
      await uploadReservedPhoto(item.storage_path, await preparePhoto(file));
      await refresh();
    } catch {
      setError("Der erneute Upload war nicht erfolgreich. Aktualisiere die Ansicht; falls das Foto weiterhin fehlt, lösche den Eintrag und lade es erneut hoch.");
    } finally { setWorking(false); }
  }

  function pasteImages(event: React.ClipboardEvent<HTMLDivElement>) {
    event.preventDefault();
    const pasted = getPastedImages(event.clipboardData.items);
    if (!pasted.length) {
      setError("In der Zwischenablage wurde kein unterstütztes Bild gefunden. Nutze sonst „Fotos auswählen“.");
      return;
    }
    setFiles((current) => [...current, ...pasted]);
    setError(null);
  }

  return <section aria-label={`Pinnwand ${board.name}`}>
    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h2 className="font-serif text-xl break-words">{board.name}</h2>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" disabled={busy} onClick={() => void refresh()}>Fotos aktualisieren</Button>
        <Button variant="secondary" disabled={busy} onClick={onRename}>Umbenennen</Button>
        <Button variant="secondary" disabled={busy} onClick={onDelete}>Pinnwand löschen</Button>
        <Button disabled={busy} onClick={() => setUploading(true)}>Fotos hinzufügen</Button>
      </div>
    </div>
    {error && <p role="alert" className="mb-4 text-sm text-rose-700">{error}</p>}
    {loading ? <p>Fotos werden geladen …</p> : items.length === 0 ? <EmptyState title="Noch keine Fotos"
      description="Füge Fotos hinzu, um eure Ideen zu sammeln." action={<Button onClick={() => setUploading(true)}>Fotos hinzufügen</Button>} /> :
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((item) => <li key={item.id} className="overflow-hidden rounded-xl border border-stone-200 bg-white">
          <button type="button" className="block w-full text-left" aria-label={`Foto öffnen${item.note ? `: ${item.note}` : ""}`} onClick={() => setViewing(item)}>
            <Photo key={`${item.id}-${revision}`} path={item.storage_path} revision={revision} />
          </button>
          {item.note && <p className="break-words p-3 text-sm">{item.note}</p>}
        </li>)}
      </ul>}
    <SafeDialog busy={busy} open={uploading} title="Fotos hinzufügen" onClose={() => { setUploading(false); setFiles([]); }}>
      {uploading && <ItemDetailsForm busy={busy} onSave={(details) => void upload(details)} onCancel={() => { setUploading(false); setFiles([]); }}>
        <div>
          <span className="mb-1.5 block text-sm font-medium text-stone-700">Aus der Zwischenablage einfügen</span>
          <div
            role="textbox"
            aria-label="Bild aus der Zwischenablage einfügen"
            aria-multiline="false"
            contentEditable
            suppressContentEditableWarning
            onPaste={pasteImages}
            className={`${inputClass} min-h-12 cursor-text`}
          >
            Hier tippen und ein kopiertes Bild einfügen
          </div>
          <p className="mt-1 text-xs text-stone-500">Auf dem iPhone das Feld gedrückt halten und „Einfügen“ wählen. Falls Safari das Bild nicht anbietet, nutze die Fotoauswahl darunter.</p>
        </div>
        <Field label="Fotos auswählen"><input type="file" accept={ACCEPT} multiple className={inputClass}
          onChange={(event) => {
            setFiles((current) => [...current, ...Array.from(event.target.files ?? [])]);
            event.target.value = "";
          }} /></Field>
        {files.length > 0 && (
          <div className="flex items-center justify-between gap-3 text-sm text-stone-600">
            <span>{files.length} {files.length === 1 ? "Bild" : "Bilder"} ausgewählt</span>
            <Button variant="secondary" disabled={busy} onClick={() => setFiles([])}>Auswahl leeren</Button>
          </div>
        )}
        <p className="text-sm text-stone-500">JPEG, PNG oder WebP, bis 20 MB pro Foto. HEIC nur, wenn der Browser es unterstützt; sonst bitte in JPEG umwandeln. Notiz und Link gelten für alle ausgewählten Fotos.</p>
        {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
      </ItemDetailsForm>}
    </SafeDialog>
    <SafeDialog busy={busy} open={viewing !== null} title="Foto ansehen" onClose={() => setViewing(null)}>
      {viewing && <>
        <Photo key={`${viewing.id}-${revision}`} path={viewing.storage_path} revision={revision} full />
        {viewing.note && <p className="mt-3 whitespace-pre-wrap break-words">{viewing.note}</p>}
        {viewing.source_url && toSafeWebsite(viewing.source_url) && <a className="mt-3 inline-block break-all text-accent underline"
          href={toSafeWebsite(viewing.source_url) ?? undefined} target="_blank" rel="noopener noreferrer">Quelle öffnen</a>}
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="secondary" disabled={busy} onClick={() => { setEditing(viewing); setViewing(null); }}>Bearbeiten</Button>
          <Button variant="danger" disabled={busy} onClick={() => { setDeleting(viewing); setViewing(null); }}>Löschen</Button>
          <Button variant="secondary" disabled={busy} onClick={() => setViewing(null)}>Schließen</Button>
        </div>
        <label className="mt-4 block text-sm text-stone-600">
          Fehlendes Foto erneut hochladen
          <input type="file" accept={ACCEPT} disabled={busy} className={`${inputClass} mt-1`}
            onChange={(event) => { const file = event.target.files?.[0]; event.target.value = ""; if (file) void retry(viewing, file); }} />
        </label>
        <p className="mt-1 text-xs text-stone-500">Nur für unvollständige Uploads. Vorhandene Fotos werden nicht überschrieben.</p>
        {error && <p role="alert" className="mt-3 text-sm text-rose-700">{error}</p>}
      </>}
    </SafeDialog>
    <SafeDialog busy={busy} open={editing !== null} title="Foto bearbeiten" onClose={() => setEditing(null)}>
      {editing && <ItemDetailsForm key={editing.id} initial={editing} busy={busy} onSave={(details) => void save(details)} onCancel={() => setEditing(null)}>
        {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
      </ItemDetailsForm>}
    </SafeDialog>
    <SafeDialog busy={busy} open={deleting !== null} title="Foto löschen?" onClose={() => setDeleting(null)}>
      <p className="text-stone-600">Das Foto und seine Notiz werden unwiderruflich gelöscht.</p>
      {error && <p role="alert" className="mt-3 text-sm text-rose-700">{error}</p>}
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="secondary" disabled={busy} onClick={() => setDeleting(null)}>Abbrechen</Button>
        <Button variant="danger" disabled={busy} onClick={() => void remove()}>{busy ? "Wird gelöscht …" : "Löschen"}</Button>
      </div>
    </SafeDialog>
  </section>;
}
