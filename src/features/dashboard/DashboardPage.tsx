import { useState } from "react";
import { Link } from "react-router";
import { useAppData } from "../../app/appData";
import PageHeader from "../../components/PageHeader";
import { useInbox } from "../inbox/InboxContext";
import { summarizeBudget } from "../budget/budgetSummary";
import { adultCount, summarizeGuests } from "../guests/guestStats";
import { formatEuro } from "../../utils/format";
import NextTasksCard from "./NextTasksCard";
import WaitingForCard from "./WaitingForCard";
import WeddingOverview from "./WeddingOverview";
import { nextTasks } from "./dashboardData";

interface SummaryTileProps {
  label: string;
  value: string;
  to: string;
}

function SummaryTile({ label, value, to }: SummaryTileProps) {
  return (
    <Link to={to} className="rounded-2xl border border-stone-200 bg-white p-5 transition-colors hover:bg-stone-50">
      <div className="text-sm text-stone-500">{label}</div>
      <div className="mt-1 font-serif text-xl">{value}</div>
    </Link>
  );
}

export default function DashboardPage() {
  const { wedding, tasks, guests, vendors, budgetEntries, budgetTarget } = useAppData();
  const { openItems } = useInbox();

  // Captured once per visit so the countdown does not change during a render.
  const [today] = useState(() => new Date());
  const guestSummary = summarizeGuests(guests);
  const budget = summarizeBudget(budgetEntries, budgetTarget, adultCount(guests));
  const doneTasks = tasks.filter((task) => task.status === "done").length;

  return (
    <>
      <PageHeader title="Übersicht" />

      <div className="flex flex-col gap-4">
        <WeddingOverview wedding={wedding} today={today} />

        <div className="grid gap-4 md:grid-cols-2">
          <NextTasksCard tasks={nextTasks(tasks, today)} />
          <WaitingForCard tasks={tasks} vendors={vendors} />
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <SummaryTile
            label="Gäste"
            value={`${guestSummary.byStatus.accepted} zugesagt / ${guestSummary.total} geplant`}
            to="/guests"
          />
          <SummaryTile
            label="Budget"
            value={
              budgetTarget === null
                ? `${formatEuro(budget.committed)} fest zugesagt`
                : `${formatEuro(budget.committed)} / ${formatEuro(budgetTarget)}`
            }
            to="/budget"
          />
          <SummaryTile label="Aufgaben" value={`${doneTasks} erledigt / ${tasks.length} gesamt`} to="/tasks" />
          <SummaryTile label="Eingang" value={`${openItems.length} offen`} to="/inbox" />
        </div>
      </div>
    </>
  );
}
