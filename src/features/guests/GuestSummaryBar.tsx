import type { GuestSummary } from "./guestStats";

interface GuestSummaryBarProps {
  summary: GuestSummary;
}

export default function GuestSummaryBar({ summary }: GuestSummaryBarProps) {
  const items = [
    { label: "Gesamt", value: summary.total },
    { label: "Eingeladen", value: summary.byStatus.invited },
    { label: "Zugesagt", value: summary.byStatus.accepted },
    { label: "Abgesagt", value: summary.byStatus.declined },
    { label: "Offen", value: summary.byStatus.pending },
  ];

  return (
    <section aria-label="Gästeübersicht" className="mb-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {items.map((item) => (
          <div key={item.label} className="rounded-xl border border-stone-200 bg-white p-4">
            <div className="font-serif text-2xl">{item.value}</div>
            <div className="text-sm text-stone-500">{item.label}</div>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-stone-500">
        Zahlen in Personen, inklusive Begleitungen und Kinder.
      </p>
    </section>
  );
}
