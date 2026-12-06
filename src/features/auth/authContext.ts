import { createContext, useContext } from "react";

export type AuthStatus =
  | "loading"
  | "not_configured"
  | "error"
  | "signed_out"
  | "no_wedding"
  | "ready";

export interface AuthValue {
  status: AuthStatus;
  email: string | null;
  weddingId: string | null;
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
