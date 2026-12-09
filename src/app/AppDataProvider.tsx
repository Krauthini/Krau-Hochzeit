import { useEffect, useState, type ReactNode } from "react";
import Button from "../components/Button";
import { useAuth } from "../features/auth/authContext";
import { InboxContext, type InboxContextValue } from "../features/inbox/InboxContext";
import { requireSupabase } from "../lib/supabase";
import { useWeddingRows, type LoadStatus } from "../lib/useWeddingRows";
import type { BudgetEntry } from "../types/budget";
import type { Guest } from "../types/guest";
import type { InboxItem } from "../types/inbox";
import type { WeddingMember } from "../types/member";
import type { Task } from "../types/task";
import type { Vendor, VendorOpinion } from "../types/vendor";
import type { Wedding } from "../types/wedding";
import { AppDataContext, type AppData } from "./appData";

interface WeddingRow {
  name: string;
  wedding_date: string | null;
  location_region: string;
  budget_target: number | string | null;
}

const SAVE_ERROR = "Die Änderung konnte gerade nicht gespeichert werden. Bitte versuche es erneut.";

function FullPageMessage({ children }: { children: ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center text-stone-600">
      {children}
    </main>
  );
}

// Loads all data of ONE wedding from Supabase and keeps it in sync. It is remounted (via key)
// when another wedding is opened, so data of different weddings never mixes.
export default function AppDataProvider({ weddingId, children }: { weddingId: string; children: ReactNode }) {
  const { reloadWeddings, userId } = useAuth();
  const [saveError, setSaveError] = useState(false);
  const reportSaveError = () => setSaveError(true);

  const tasks = useWeddingRows<Task>("tasks", weddingId, reportSaveError);
  const guests = useWeddingRows<Guest>("guests", weddingId, reportSaveError);
  const vendors = useWeddingRows<Vendor>("vendors", weddingId, reportSaveError);
  const opinions = useWeddingRows<VendorOpinion>("vendor_opinions", weddingId, reportSaveError);
  const budget = useWeddingRows<BudgetEntry>("budget_items", weddingId, reportSaveError);
  const inbox = useWeddingRows<InboxItem>("inbox_items", weddingId, reportSaveError);

  const [wedding, setWedding] = useState<Wedding>({ name: "", date: null, region: "" });
  const [budgetTarget, setBudgetTarget] = useState<number | null>(null);
  const [weddingStatus, setWeddingStatus] = useState<LoadStatus>("loading");
  const [members, setMembers] = useState<WeddingMember[]>([]);
  const [membersStatus, setMembersStatus] = useState<LoadStatus>("loading");
  const [refreshError, setRefreshError] = useState(false);

  async function refreshMembers() {
    const { data, error } = await requireSupabase().rpc("list_wedding_members", { wid: weddingId });
    if (error) throw error;
    setMembers((data ?? []) as WeddingMember[]);
  }

  useEffect(() => {
    let active = true;
    requireSupabase()
      .rpc("list_wedding_members", { wid: weddingId })
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          console.error("Could not load wedding members", error);
          setMembersStatus("error");
          return;
        }
        setMembers((data ?? []) as WeddingMember[]);
        setMembersStatus("ready");
      });
    return () => {
      active = false;
    };
  }, [weddingId]);

  useEffect(() => {
    let active = true;
    requireSupabase()
      .from("weddings")
      .select("name, wedding_date, location_region, budget_target")
      .eq("id", weddingId)
      .single()
      .then(({ data, error }) => {
        if (!active) return;
        if (error || !data) {
          console.error("Could not load wedding", error);
          setWeddingStatus("error");
          return;
        }
        const row = data as WeddingRow;
        setWedding({ name: row.name, date: row.wedding_date, region: row.location_region });
        setBudgetTarget(row.budget_target === null ? null : Number(row.budget_target));
        setWeddingStatus("ready");
      });
    return () => {
      active = false;
    };
  }, [weddingId]);

  async function updateWeddingRow(patch: Record<string, unknown>): Promise<boolean> {
    const { error } = await requireSupabase().from("weddings").update(patch).eq("id", weddingId);
    if (error) {
      console.error("Could not save wedding", error);
      setSaveError(true);
    }
    return !error;
  }

  async function refreshData(): Promise<boolean> {
    setRefreshError(false);
    try {
      const [, , , , , , memberResult, weddingResult] = await Promise.all([
        tasks.refresh(),
        guests.refresh(),
        vendors.refresh(),
        opinions.refresh(),
        budget.refresh(),
        inbox.refresh(),
        requireSupabase().rpc("list_wedding_members", { wid: weddingId }),
        requireSupabase()
          .from("weddings")
          .select("name, wedding_date, location_region, budget_target")
          .eq("id", weddingId)
          .single(),
      ]);
      if (memberResult.error) throw memberResult.error;
      if (weddingResult.error || !weddingResult.data) throw weddingResult.error;

      setMembers((memberResult.data ?? []) as WeddingMember[]);
      const row = weddingResult.data as WeddingRow;
      setWedding({ name: row.name, date: row.wedding_date, region: row.location_region });
      setBudgetTarget(row.budget_target === null ? null : Number(row.budget_target));
      return true;
    } catch (caught) {
      console.error("Could not refresh wedding data", caught);
      setRefreshError(true);
      return false;
    }
  }

  const statuses = [tasks, guests, vendors, opinions, budget, inbox].map((part) => part.status);
  statuses.push(weddingStatus, membersStatus);
  if (statuses.includes("error")) {
    return (
      <FullPageMessage>
        <p>Die Daten konnten gerade nicht geladen werden.</p>
        {/* ponytail: a reload retries everything; per-table retry is not worth the code. */}
        <Button onClick={() => window.location.reload()}>Erneut versuchen</Button>
      </FullPageMessage>
    );
  }
  if (statuses.includes("loading")) {
    return <FullPageMessage>Wird geladen …</FullPageMessage>;
  }

  const value: AppData = {
    wedding,
    refreshData,
    saveWedding: async (next) => {
      const saved = await updateWeddingRow({
        name: next.name,
        wedding_date: next.date,
        location_region: next.region,
      });
      if (saved) {
        setWedding(next);
        // The wedding switcher shows the name, so refresh that list too.
        void reloadWeddings().catch((caught: unknown) => console.error("Could not refresh weddings", caught));
      }
      return saved;
    },
    members,
    saveMyName: async (name) => {
      if (!userId) return false;
      const { error } = await requireSupabase()
        .from("wedding_members")
        .update({ display_name: name })
        .eq("wedding_id", weddingId)
        .eq("user_id", userId);
      if (error) {
        console.error("Could not save name", error);
        setSaveError(true);
        return false;
      }
      await refreshMembers().catch((caught: unknown) => console.error("Could not refresh members", caught));
      return true;
    },
    tasks: tasks.rows,
    taskActions: tasks.actions,
    guests: guests.rows,
    guestActions: guests.actions,
    vendors: vendors.rows,
    vendorActions: vendors.actions,
    vendorOpinions: opinions.rows,
    opinionActions: opinions.actions,
    budgetEntries: budget.rows,
    budgetActions: budget.actions,
    budgetTarget,
    saveBudgetTarget: (target) => {
      const previous = budgetTarget;
      setBudgetTarget(target);
      void updateWeddingRow({ budget_target: target }).then((saved) => {
        if (!saved) setBudgetTarget(previous);
      });
    },
  };

  const inboxValue: InboxContextValue = {
    openItems: inbox.rows.filter((item) => item.processed_at === null),
    addItem: (input) =>
      inbox.actions.add({ ...input, created_at: new Date().toISOString(), processed_at: null }),
    markDone: (id) => inbox.actions.update(id, { processed_at: new Date().toISOString() }),
    removeItem: inbox.actions.remove,
  };

  return (
    <AppDataContext.Provider value={value}>
      <InboxContext.Provider value={inboxValue}>
        {saveError && (
          <div
            role="alert"
            className="fixed inset-x-3 top-3 z-50 mx-auto flex max-w-md items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 shadow-lg"
          >
            <p className="flex-1">{SAVE_ERROR}</p>
            <button type="button" className="font-medium underline" onClick={() => setSaveError(false)}>
              Schließen
            </button>
          </div>
        )}
        {refreshError && (
          <div
            role="alert"
            className="fixed inset-x-3 top-16 z-50 mx-auto max-w-md rounded-xl border border-rose-200 bg-rose-50 p-3 text-center text-sm text-rose-800 shadow-lg"
          >
            Die Aktualisierung ist fehlgeschlagen. Bitte versuche es erneut.
          </div>
        )}
        {children}
      </InboxContext.Provider>
    </AppDataContext.Provider>
  );
}
