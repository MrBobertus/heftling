"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

// Hier landet man über den Link aus der "Passwort zurücksetzen"-Mail.
// Der Supabase-Client tauscht den Code aus der URL selbst gegen eine Sitzung ein.
export default function PasswortNeuPage() {
  const [zustand, setZustand] = useState<"pruefen" | "bereit" | "ungueltig">("pruefen");
  const [fehler, setFehler] = useState<string | null>(null);
  const [laedt, setLaedt] = useState(false);
  const router = useRouter();

  useEffect(() => {
    let abgebrochen = false;
    createClient()
      .auth.getSession()
      .then(({ data }) => {
        if (!abgebrochen) setZustand(data.session ? "bereit" : "ungueltig");
      });
    return () => {
      abgebrochen = true;
    };
  }, []);

  async function speichern(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setFehler(null);

    const formular = new FormData(e.currentTarget);
    const passwort = String(formular.get("passwort"));
    if (passwort !== String(formular.get("passwort_wdh"))) {
      setFehler("Die Passwörter stimmen nicht überein.");
      return;
    }

    setLaedt(true);
    const { error } = await createClient().auth.updateUser({ password: passwort });
    if (error) {
      setFehler(error.message);
      setLaedt(false);
      return;
    }

    router.push("/");
    router.refresh();
  }

  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-5 px-4 py-10">
      <h1 className="text-2xl font-bold">Neues Passwort</h1>

      {zustand === "pruefen" && <p className="text-muted">Link wird geprüft…</p>}

      {zustand === "ungueltig" && (
        <div className="flex flex-col gap-3 rounded-2xl bg-secondary/20 p-4">
          <p>Der Link ist ungültig oder abgelaufen. Bitte fordere einen neuen an und öffne ihn im selben Browser.</p>
          <Link href="/passwort-vergessen" className="text-primary hover:underline">Neuen Link anfordern</Link>
        </div>
      )}

      {zustand === "bereit" && (
        <form onSubmit={speichern} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1 text-sm">
            Neues Passwort
            <input
              name="passwort"
              type="password"
              minLength={6}
              required
              autoComplete="new-password"
              className="rounded-xl border border-secondary bg-background px-3 py-2 text-base"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Passwort wiederholen
            <input
              name="passwort_wdh"
              type="password"
              minLength={6}
              required
              autoComplete="new-password"
              className="rounded-xl border border-secondary bg-background px-3 py-2 text-base"
            />
          </label>
          {fehler && <p className="rounded-xl bg-highlight/15 px-3 py-2 text-sm">{fehler}</p>}
          <button
            type="submit"
            disabled={laedt}
            className="rounded-xl bg-primary px-4 py-2.5 font-semibold text-white hover:bg-highlight disabled:opacity-60"
          >
            {laedt ? "Speichert…" : "Passwort speichern"}
          </button>
        </form>
      )}
    </main>
  );
}
