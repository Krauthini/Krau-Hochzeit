import { useEffect, useState } from "react";
import { loadPhoto } from "./inspirationApi";

type PhotoState = { status: "loading" } | { status: "error" } | { status: "ready"; url: string };

export default function Photo({ path, revision, full = false }: { path: string; revision: number; full?: boolean }) {
  const [state, setState] = useState<PhotoState>({ status: "loading" });

  useEffect(() => {
    let active = true;
    let objectUrl: string | undefined;
    const controller = new AbortController();
    loadPhoto(path, controller.signal).then((blob) => {
      if (!active) return;
      objectUrl = URL.createObjectURL(blob);
      setState({ status: "ready", url: objectUrl });
    }).catch(() => {
      if (active) setState({ status: "error" });
    });
    return () => {
      active = false;
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [path, revision]);

  if (state.status === "loading") return <p className="p-4 text-sm text-stone-500">Foto wird geladen …</p>;
  if (state.status === "error") return (
    <p className="p-4 text-sm text-rose-700" role="status">
      Foto nicht verfügbar. Der Upload oder das Löschen könnte unvollständig sein; prüfe deine Verbindung,
      aktualisiere die Ansicht oder versuche den Upload bzw. das Löschen erneut.
    </p>
  );
  return <img src={state.url} alt="Gespeicherte Inspiration" className={full ? "max-h-[60dvh] w-full object-contain" : "aspect-square w-full object-cover"} />;
}
