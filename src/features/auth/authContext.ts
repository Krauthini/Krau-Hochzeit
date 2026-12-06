import { createContext, useContext } from "react";

export type AuthStatus =
  | "loading"
  | "not_configured"
  | "error"
  | "signed_out"
  | "no_wedding"
  | "ready";

export interface WeddingSummary {
  id: string;
  name: string;
}

export interface AuthValue {
  status: AuthStatus;
  userId: string | null;
  email: string | null;
  /** Platform admins see every wedding. */
  isAdmin: boolean;
  /** Weddings this account can open: its own, or all of them for admins. */
  weddings: WeddingSummary[];
  /** The wedding currently open, or null when there is none. */
  weddingId: string | null;
  selectWedding: (id: string) => void;
  /** Reloads the wedding list, e.g. after creating one, and optionally opens it. */
  reloadWeddings: (selectId?: string) => Promise<void>;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthValue | null>(null);

export function useAuth(): AuthValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
