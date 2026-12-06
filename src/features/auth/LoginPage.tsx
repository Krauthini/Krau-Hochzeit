import { useState, type FormEvent } from "react";
import banner from "../../assets/krau-hochzeit-banner.png";
import Button from "../../components/Button";
import Field, { inputClass } from "../../components/Field";
import { supabase } from "../../lib/supabase";

// Email and password login for the two partners. Sign-up is disabled in Supabase,
// so accounts are created in the Supabase dashboard only. No login emails are sent.
export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;

    setBusy(true);
    setError(null);
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setBusy(false);

    if (signInError) {
      console.error("Login failed", signInError);
      setError("E-Mail-Adresse oder Passwort stimmen nicht. Bitte versuche es erneut.");
      return;
    }
    // On success, AuthProvider receives the session and the app opens by itself.
  }

  return (
    <main className="flex min-h-dvh items-center justify-center p-6">
      <section className="w-full max-w-sm rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <h1>
          <img src={banner} alt="Krau-Hochzeit" className="w-full" />
        </h1>

        <form onSubmit={signIn} className="mt-6 flex flex-col gap-4">
          <Field label="E-Mail">
            <input
              type="email"
              required
              autoFocus
              autoComplete="email"
              className={inputClass}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </Field>
          <Field label="Passwort">
            <input
              type="password"
              required
              autoComplete="current-password"
              className={inputClass}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </Field>
          {error && <p className="text-sm text-rose-700">{error}</p>}
          <Button type="submit" disabled={busy}>
            {busy ? "Wird angemeldet…" : "Anmelden"}
          </Button>
        </form>
      </section>
    </main>
  );
}
