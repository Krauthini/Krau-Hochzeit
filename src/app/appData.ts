import { createContext, useContext } from "react";
import type { RowActions } from "../lib/useWeddingRows";
import type { BudgetEntry } from "../types/budget";
import type { Guest } from "../types/guest";
import type { WeddingMember } from "../types/member";
import type { Task } from "../types/task";
import type { Vendor, VendorOpinion } from "../types/vendor";
import type { Wedding } from "../types/wedding";

export interface AppData {
  wedding: Wedding;
  /** Reloads the current wedding and its data from Supabase. */
  refreshData: () => Promise<boolean>;
  /** Saves the wedding settings. Resolves to false if saving failed. */
  saveWedding: (wedding: Wedding) => Promise<boolean>;
  members: WeddingMember[];
  /** Sets the name shown for the logged-in person. Resolves to false if saving failed. */
  saveMyName: (name: string) => Promise<boolean>;
  tasks: Task[];
  taskActions: RowActions<Task>;
  guests: Guest[];
  guestActions: RowActions<Guest>;
  vendors: Vendor[];
  vendorActions: RowActions<Vendor>;
  /** Every member's opinions on vendors and locations. */
  vendorOpinions: VendorOpinion[];
  opinionActions: RowActions<VendorOpinion>;
  budgetEntries: BudgetEntry[];
  budgetActions: RowActions<BudgetEntry>;
  budgetTarget: number | null;
  saveBudgetTarget: (target: number | null) => void;
}

export const AppDataContext = createContext<AppData | null>(null);

export function useAppData(): AppData {
  const context = useContext(AppDataContext);
  if (!context) {
    throw new Error("useAppData must be used inside AppDataProvider");
  }
  return context;
}
