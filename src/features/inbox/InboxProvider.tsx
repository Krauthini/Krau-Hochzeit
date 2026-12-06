import { useState, type ReactNode } from "react";
import type { InboxItem } from "../../types/inbox";
import { InboxContext, type InboxContextValue } from "./InboxContext";

// ponytail: shared in memory so Quick Add (in the layout) and the Inbox page see
// the same list. Data is lost on reload until the Supabase layer replaces this.
export default function InboxProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<InboxItem[]>([]);

  const value: InboxContextValue = {
    openItems: items.filter((item) => item.processed_at === null),
    addItem: (input) =>
      setItems((prev) => [
        ...prev,
        { id: crypto.randomUUID(), created_at: new Date().toISOString(), processed_at: null, ...input },
      ]),
    markDone: (id) =>
      setItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, processed_at: new Date().toISOString() } : item)),
      ),
    removeItem: (id) => setItems((prev) => prev.filter((item) => item.id !== id)),
  };

  return <InboxContext.Provider value={value}>{children}</InboxContext.Provider>;
}
