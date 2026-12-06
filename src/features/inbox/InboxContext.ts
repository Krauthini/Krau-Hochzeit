import { createContext, useContext } from "react";
import type { InboxItem, InboxItemInput } from "../../types/inbox";

export interface InboxContextValue {
  /** Items that are not marked done yet, oldest first. */
  openItems: InboxItem[];
  addItem: (input: InboxItemInput) => void;
  markDone: (id: string) => void;
  removeItem: (id: string) => void;
}

export const InboxContext = createContext<InboxContextValue | null>(null);

export function useInbox(): InboxContextValue {
  const context = useContext(InboxContext);
  if (!context) {
    throw new Error("useInbox must be used inside InboxProvider");
  }
  return context;
}
