import { useEffect, useState } from "react";
import { ExternalLink } from "lucide-react";
import { displayUrl, toSafeWebsite } from "../../utils/url";

interface PreviewMetadata {
  title: string;
  description: string | null;
}

export default function WebsitePreview({ website }: { website: string }) {
  const [metadata, setMetadata] = useState<PreviewMetadata | null>(null);
  const safeWebsite = toSafeWebsite(website);

  useEffect(() => {
    let active = true;
    setMetadata(null);

    if (!safeWebsite) return;

    fetch(`/api/link-preview?url=${encodeURIComponent(safeWebsite)}`)
      .then((response) => {
        if (!response.ok) throw new Error("Preview unavailable");
        return response.json() as Promise<PreviewMetadata>;
      })
      .then((data) => {
        if (active) setMetadata(data);
      })
      .catch(() => {
        if (active) setMetadata(null);
      });

    return () => {
      active = false;
    };
  }, [safeWebsite]);

  if (!safeWebsite) return <p className="break-all text-sm text-stone-500">{displayUrl(website)}</p>;
  const hostname = new URL(safeWebsite).hostname;

  return (
    <a
      href={safeWebsite}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-start justify-between gap-3 rounded-lg border border-stone-200 bg-stone-50 p-3 text-left hover:bg-stone-100"
    >
      <span className="min-w-0">
        <span className="block truncate text-sm font-medium text-stone-800">{metadata?.title ?? hostname}</span>
        {metadata?.description && (
          <span className="mt-1 line-clamp-2 block text-xs text-stone-600">{metadata.description}</span>
        )}
        <span className="mt-1 block truncate text-xs text-stone-500">{displayUrl(safeWebsite)}</span>
      </span>
      <ExternalLink size={16} className="mt-0.5 shrink-0 text-stone-500" aria-hidden="true" />
    </a>
  );
}
