import { useEffect, useState } from "react";
import { requireSupabase } from "./supabase";

export type WeddingTable =
  | "tasks"
  | "guests"
  | "vendors"
  | "vendor_opinions"
  | "budget_items"
  | "inbox_items";
export type LoadStatus = "loading" | "ready" | "error";

export interface RowActions<T extends { id: string }> {
  /** Returns the id of the new row. */
  add: (input: Omit<T, "id">) => string;
  update: (id: string, patch: Partial<Omit<T, "id">>) => void;
  remove: (id: string) => void;
}

async function selectRows<T>(table: WeddingTable, weddingId: string): Promise<T[]> {
  const { data, error } = await requireSupabase()
    .from(table)
    .select("*")
    .eq("wedding_id", weddingId)
    .order("created_at");
  if (error) throw error;
  return (data ?? []) as T[];
}

// All rows of one table for one wedding. Changes show up immediately and are written in the
// background. If a write fails, the real state is loaded again and onSaveError is called.
// ponytail: if an edit is made while the insert of the same new row is still in flight, the
// edit can be lost. The window is a few milliseconds; the upgrade path is a write queue.
export function useWeddingRows<T extends { id: string }>(
  table: WeddingTable,
  weddingId: string,
  onSaveError: () => void,
) {
  const [rows, setRows] = useState<T[]>([]);
  const [status, setStatus] = useState<LoadStatus>("loading");

  useEffect(() => {
    let active = true;
    selectRows<T>(table, weddingId)
      .then((loaded) => {
        if (!active) return;
        setRows(loaded);
        setStatus("ready");
      })
      .catch((caught: unknown) => {
        console.error(`Could not load ${table}`, caught);
        if (active) setStatus("error");
      });
    return () => {
      active = false;
    };
  }, [table, weddingId]);

  async function write(request: PromiseLike<{ error: unknown }>) {
    const { error } = await request;
    if (!error) return;
    console.error(`Could not save ${table}`, error);
    onSaveError();
    try {
      setRows(await selectRows<T>(table, weddingId));
    } catch (caught) {
      console.error(`Could not reload ${table}`, caught);
    }
  }

  const actions: RowActions<T> = {
    add: (input) => {
      const row = { ...input, id: crypto.randomUUID() } as T;
      setRows((prev) => [...prev, row]);
      void write(requireSupabase().from(table).insert({ ...row, wedding_id: weddingId }));
      return row.id;
    },
    update: (id, patch) => {
      setRows((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)));
      void write(requireSupabase().from(table).update(patch as Record<string, unknown>).eq("id", id));
    },
    remove: (id) => {
      setRows((prev) => prev.filter((row) => row.id !== id));
      void write(requireSupabase().from(table).delete().eq("id", id));
    },
  };

  async function refresh(): Promise<void> {
    setRows(await selectRows<T>(table, weddingId));
  }

  return { rows, status, actions, refresh };
}
