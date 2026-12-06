import { useNavigate } from "react-router";
import { useAuth } from "../auth/authContext";

const NEW_WEDDING = "__new__";

// Only shown to accounts that can open more than one wedding (admins).
export default function WeddingSwitcher({ className = "" }: { className?: string }) {
  const { isAdmin, weddings, weddingId, selectWedding } = useAuth();
  const navigate = useNavigate();
  if (!isAdmin && weddings.length < 2) return null;

  return (
    <select
      aria-label="Hochzeit wechseln"
      className={`rounded-lg border border-stone-300 bg-white px-2 py-1.5 text-sm ${className}`}
      value={weddingId ?? ""}
      onChange={(event) => {
        if (event.target.value === NEW_WEDDING) navigate("/weddings/new");
        else selectWedding(event.target.value);
      }}
    >
      {weddings.map((wedding) => (
        <option key={wedding.id} value={wedding.id}>
          {wedding.name || "Ohne Namen"}
        </option>
      ))}
      {isAdmin && <option value={NEW_WEDDING}>+ Neue Hochzeit …</option>}
    </select>
  );
}
