"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { ProfilRepository } from "@/lib/repositories/ProfilRepository";

const BESTAETIGUNG = "LÖSCHEN";

// Konto endgültig löschen: Passwort und Bestätigungswort müssen eingegeben werden
export function KontoLoeschen({ email }: { email: string }) {
  const [offen, setOffen] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const [laedt, setLaedt] = useState(false);
  const router = useRouter();

  async function loeschen(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setFehler(null);

    const f = new FormData(e.currentTarget);
    if (String(f.get("bestaetigung")).trim().toUpperCase() !== BESTAETIGUNG) {
      setFehler(`Bitte gib zur Bestätigung ${BESTAETIGUNG} ein.`);
      return;
    }

    setLaedt(true);
    const supabase = createClient();

    // Passwort prüfen, indem man sich nochmal anmeldet
    const { error: loginFehler } = await supabase.auth.signInWithPassword({
      email,
      password: String(f.get("passwort")),
    });
    if (loginFehler) {
      setFehler("Das Passwort ist falsch.");
      setLaedt(false);
      return;
    }

    try {
      await new ProfilRepository(supabase).kontoLoeschen();
    } catch (e) {
      setFehler((e as Error).message);
      setLaedt(false);
      return;
    }

    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  if (!offen) {
    return (
      <button onClick={() => setOffen(true)} className="self-start text-sm text-muted underline-offset-2 hover:underline">
        Konto löschen
      </button>
    );
  }

  return (
    <form onSubmit={loeschen} className="flex flex-col gap-3 rounded-2xl border border-highlight bg-highlight/10 p-4">
      <h2 className="font-semibold">Konto endgültig löschen</h2>
      <p className="text-sm text-muted">
        Dein Profil, alle Berichte und alle Einträge werden gelöscht. Das lässt sich nicht rückgängig machen.
      </p>
      <label className="flex flex-col gap-1 text-sm">
        Passwort
        <input
          name="passwort"
          type="password"
          required
          autoComplete="current-password"
          className="rounded-xl border border-secondary bg-background px-3 py-2 text-base"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Zur Bestätigung {BESTAETIGUNG} eingeben
        <input
          name="bestaetigung"
          required
          autoComplete="off"
          className="rounded-xl border border-secondary bg-background px-3 py-2 text-base"
        />
      </label>
      {fehler && <p className="text-sm">{fehler}</p>}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={laedt}
          className="flex-1 rounded-xl bg-highlight px-4 py-2.5 font-semibold text-white disabled:opacity-60"
        >
          {laedt ? "Wird gelöscht…" : "Konto löschen"}
        </button>
        <button type="button" onClick={() => setOffen(false)} className="rounded-xl px-4 py-2.5 text-muted hover:bg-secondary/30">
          Abbrechen
        </button>
      </div>
    </form>
  );
}
