"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { NachweisRepository } from "@/lib/repositories/NachweisRepository";

// Bericht löschen, erst nach Bestätigung
export function BerichtLoeschen({ id, nummer }: { id: number; nummer: number }) {
  const [fragen, setFragen] = useState(false);
  const [laedt, setLaedt] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const router = useRouter();

  async function loeschen() {
    setLaedt(true);
    setFehler(null);
    try {
      await new NachweisRepository(createClient()).loeschen(id);
      router.push("/");
      router.refresh();
    } catch (e) {
      setFehler((e as Error).message);
      setLaedt(false);
    }
  }

  if (!fragen) {
    return (
      <button
        onClick={() => setFragen(true)}
        className="self-center rounded-xl px-4 py-2 text-sm text-muted underline-offset-2 hover:underline"
      >
        Bericht löschen
      </button>
    );
  }

  return (
    <div role="alertdialog" className="flex flex-col gap-3 rounded-2xl border border-highlight bg-highlight/10 p-4">
      <p className="font-semibold">Bericht Nr. {nummer} wirklich löschen?</p>
      <p className="text-sm text-muted">Alle Einträge dieses Berichts werden mitgelöscht. Das lässt sich nicht rückgängig machen.</p>
      {fehler && <p className="text-sm">{fehler}</p>}
      <div className="flex gap-2">
        <button
          onClick={loeschen}
          disabled={laedt}
          className="flex-1 rounded-xl bg-highlight px-4 py-2.5 font-semibold text-white disabled:opacity-60"
        >
          {laedt ? "Wird gelöscht…" : "Endgültig löschen"}
        </button>
        <button onClick={() => setFragen(false)} className="rounded-xl px-4 py-2.5 text-muted hover:bg-secondary/30">
          Abbrechen
        </button>
      </div>
    </div>
  );
}
