import { useState, type FormEvent } from "react";
import Button from "../../components/Button";
import Field, { inputClass } from "../../components/Field";
import { supabase } from "../../lib/supabase";

// Passwordless login: a 6-digit code is sent by email. Sign-up is disabled in Supabase,
// so only invited addresses can get a code.
export default function LoginPage() {
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function requestCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const address = email.trim();
    if (!supabase || !address) return;

    setBusy(true);
    setError(null);
    const { error: sendError } = await supabase.auth.signInWithOtp({
      email: address,
      options: { shouldCreateUser: false },
    });
    setBusy(false);

    if (sendError) {
      console.error("Login code could not be sent", sendError);
      setError("Der Code konnte nicht gesendet werden. Bitte prüfe die E-Mail-Adresse.");
      return;
    }
    setEmail(address);
    setStep("code");
  }

  async function verifyCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;

    setBusy(true);
    setError(null);
    const { error: verifyError } = await supabase.auth.verifyOtp({
      email,
      token: code.trim(),
      type: "email",
    });
    setBusy(false);

    if (verifyError) {
      console.error("Login code was rejected", verifyError);
      setError("Der Code ist ungültig oder abgelaufen. Bitte fordere einen neuen an.");
    }
    // On success, AuthProvider receives the session and the app opens by itself.
  }

  return (
    <main className="flex min-h-dvh items-center justify-center p-6">
      <section className="w-full max-w-sm rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
        <h1 className="font-serif text-2xl">Hochzeitsplaner</h1>

        {step === "email" ? (
          <form onSubmit={requestCode} className="mt-6 flex flex-col gap-4">
            <p className="text-sm text-stone-600">
              Gib deine E-Mail-Adresse ein. Du bekommst einen 6-stelligen Code.
            </p>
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
            {error && <p className="text-sm text-rose-700">{error}</p>}
            <Button type="submit" disabled={busy}>
              {busy ? "Wird gesendet…" : "Code senden"}
            </Button>
          </form>
        ) : (
          <form onSubmit={verifyCode} className="mt-6 flex flex-col gap-4">
            <p className="text-sm text-stone-600">
              Wir haben einen Code an <span className="font-medium">{email}</span> geschickt. Schau
              auch im Spam-Ordner nach.
            </p>
            <Field label="Code">
              <input
                inputMode="numeric"
                autoComplete="one-time-code"
                required
                autoFocus
                pattern="[0-9]{6}"
                className={`${inputClass} tracking-widest`}
                value={code}
                onChange={(event) => setCode(event.target.value)}
              />
            </Field>
            {error && <p className="text-sm text-rose-700">{error}</p>}
            <Button type="submit" disabled={busy}>
              {busy ? "Wird geprüft…" : "Anmelden"}
            </Button>
            <button
              type="button"
              className="text-sm text-stone-500 hover:underline"
              onClick={() => {
                setStep("email");
                setCode("");
                setError(null);
              }}
            >
              Andere E-Mail-Adresse verwenden
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
