import { useState, type ReactNode } from "react";
import type { BudgetEntry } from "../types/budget";
import type { Guest } from "../types/guest";
import type { Task } from "../types/task";
import type { Vendor } from "../types/vendor";
import type { Wedding } from "../types/wedding";
import { AppDataContext, type AppData } from "./appData";

// ponytail: all wedding data is kept in memory here, above the routes, so it
// survives navigation. It is lost on reload until the Supabase layer replaces it.
export default function AppDataProvider({ children }: { children: ReactNode }) {
  const [wedding, setWedding] = useState<Wedding>({ name: "", date: null, region: "" });
  const [tasks, setTasks] = useState<Task[]>([]);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [budgetEntries, setBudgetEntries] = useState<BudgetEntry[]>([]);
  const [budgetTarget, setBudgetTarget] = useState<number | null>(null);

  const value: AppData = {
    wedding,
    setWedding,
    tasks,
    setTasks,
    guests,
    setGuests,
    vendors,
    setVendors,
    budgetEntries,
    setBudgetEntries,
    budgetTarget,
    setBudgetTarget,
  };

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}
