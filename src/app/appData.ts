import { createContext, useContext, type Dispatch, type SetStateAction } from "react";
import type { BudgetEntry } from "../types/budget";
import type { Guest } from "../types/guest";
import type { Task } from "../types/task";
import type { Vendor } from "../types/vendor";
import type { Wedding } from "../types/wedding";

export interface AppData {
  wedding: Wedding;
  setWedding: Dispatch<SetStateAction<Wedding>>;
  tasks: Task[];
  setTasks: Dispatch<SetStateAction<Task[]>>;
  guests: Guest[];
  setGuests: Dispatch<SetStateAction<Guest[]>>;
  vendors: Vendor[];
  setVendors: Dispatch<SetStateAction<Vendor[]>>;
  budgetEntries: BudgetEntry[];
  setBudgetEntries: Dispatch<SetStateAction<BudgetEntry[]>>;
  budgetTarget: number | null;
  setBudgetTarget: Dispatch<SetStateAction<number | null>>;
}

export const AppDataContext = createContext<AppData | null>(null);

export function useAppData(): AppData {
  const context = useContext(AppDataContext);
  if (!context) {
    throw new Error("useAppData must be used inside AppDataProvider");
  }
  return context;
}
