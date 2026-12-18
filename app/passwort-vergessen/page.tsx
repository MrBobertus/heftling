"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";

export default function PasswortVergessenPage() {
  const [gesendet, setGesendet] = useState(false);
  const [laedt, setLaedt] = useState(false);

  async function absenden(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setLaedt(true);

    const email = String(new FormData(e.currentTarget).get("email"));
    const supabase = createClient();

    // Fehler werden absichtlich nicht angezeigt, damit man nicht herausfinden kann,
    // ob es zu einer E-Mail-Adresse ein Konto gibt.
    await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/passwort-neu`,
    });

    setGesendet(true);
    setLaedt(false);
  }

  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-5 px-4 py-10">
      <h1 className="text-2xl font-bold">Passwort vergessen</h1>

      {gesendet ? (
        <p className="rounded-2xl bg-secondary/20 p-4">
          Falls es zu dieser E-Mail-Adresse ein Konto gibt, haben wir dir einen Link zum Zurücksetzen geschickt.
          Öffne ihn bitte im selben Browser.
        </p>
      ) : (
        <form onSubmit={absenden} className="flex flex-col gap-4">
          <p className="text-muted">Gib deine E-Mail-Adresse ein. Du bekommst einen Link, mit dem du ein neues Passwort festlegen kannst.</p>
          <label className="flex flex-col gap-1 text-sm">
            E-Mail
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              className="rounded-xl border border-secondary bg-background px-3 py-2 text-base"
            />
          </label>
          <button
            type="submit"
            disabled={laedt}
            className="rounded-xl bg-primary px-4 py-2.5 font-semibold text-white hover:bg-highlight disabled:opacity-60"
          >
            {laedt ? "Wird gesendet…" : "Link anfordern"}
          </button>
        </form>
      )}

      <p className="text-sm">
        <Link href="/login" className="text-primary hover:underline">Zurück zum Login</Link>
      </p>
    </main>
  );
}
