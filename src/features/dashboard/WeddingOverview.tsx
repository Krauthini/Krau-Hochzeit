import { Link } from "react-router";
import type { Wedding } from "../../types/wedding";
import { daysUntil, formatDate } from "../../utils/format";
import { countdownLabel } from "./dashboardData";

interface WeddingOverviewProps {
  wedding: Wedding;
  today: Date;
}

export default function WeddingOverview({ wedding, today }: WeddingOverviewProps) {
  return (
    <section className="rounded-2xl border border-stone-200 bg-white p-6">
      <p className="text-sm text-stone-500">{wedding.name || "Eure Hochzeit"}</p>
      {wedding.date ? (
        <>
          <p className="mt-1 font-serif text-3xl">{formatDate(wedding.date)}</p>
          <p className="mt-1 text-stone-600">
            {countdownLabel(daysUntil(wedding.date, today))}
            {wedding.region && <span className="text-stone-400"> · {wedding.region}</span>}
          </p>
        </>
      ) : (
        <p className="mt-1 text-stone-600">
          Noch kein Hochzeitsdatum.{" "}
          <Link to="/settings" className="text-accent underline-offset-2 hover:underline">
            Datum festlegen
          </Link>
        </p>
      )}
    </section>
  );
}
