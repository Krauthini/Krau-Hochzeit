import { VENDOR_STATUS_LABELS } from "../../lib/labels";
import type { Task } from "../../types/task";
import type { Vendor } from "../../types/vendor";

interface WaitingForCardProps {
  tasks: Task[];
  vendors: Vendor[];
}

interface WaitingItem {
  key: string;
  label: string;
  detail: string;
}

// Blocked items: tasks marked "Wartet" and vendors waiting for an answer.
export default function WaitingForCard({ tasks, vendors }: WaitingForCardProps) {
  const items: WaitingItem[] = [
    ...tasks
      .filter((task) => task.status === "waiting")
      .map((task) => ({ key: `task-${task.id}`, label: task.title, detail: "Aufgabe" })),
    ...vendors
      .filter((vendor) => vendor.status === "waiting")
      .map((vendor) => ({ key: `vendor-${vendor.id}`, label: vendor.name, detail: VENDOR_STATUS_LABELS.waiting })),
  ];

  return (
    <section className="rounded-2xl border border-stone-200 bg-white p-5">
      <h2 className="mb-3 font-serif text-lg">Wartet auf</h2>
      {items.length === 0 ? (
        <p className="text-sm text-stone-500">Gerade wartet nichts auf eine Antwort.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-stone-100">
          {items.slice(0, 7).map((item) => (
            <li key={item.key} className="flex items-baseline justify-between gap-3 py-2.5">
              <span className="font-medium">{item.label}</span>
              <span className="shrink-0 text-xs text-stone-500">{item.detail}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
