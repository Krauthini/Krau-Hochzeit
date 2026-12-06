import Button from "../../components/Button";
import EmptyState from "../../components/EmptyState";
import PageHeader from "../../components/PageHeader";
import { INBOX_TYPE_LABELS } from "../../lib/labels";
import { displayUrl } from "../../utils/url";
import { useInbox } from "./InboxContext";

export default function InboxPage() {
  const { openItems, markDone, removeItem } = useInbox();

  return (
    <>
      <PageHeader title="Eingang" />

      {openItems.length === 0 ? (
        <EmptyState
          title="Keine offenen Einträge"
          description="Schnell erfasste Ideen, Links und Notizen landen hier, bis du sie erledigt hast. Über das + kannst du jederzeit etwas festhalten."
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {openItems.map((item) => (
            <li
              key={item.id}
              className="flex flex-col gap-3 rounded-xl border border-stone-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="break-words font-medium">{item.title}</p>
                <p className="text-xs text-stone-500">
                  {INBOX_TYPE_LABELS[item.type]}
                  {item.url && (
                    <>
                      {" · "}
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="break-all text-accent hover:underline"
                      >
                        {displayUrl(item.url)}
                      </a>
                    </>
                  )}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <Button variant="secondary" onClick={() => markDone(item.id)}>
                  Erledigt
                </Button>
                <Button variant="secondary" onClick={() => removeItem(item.id)}>
                  Löschen
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
