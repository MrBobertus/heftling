"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { NotenuebersichtRepository } from "@/lib/repositories/NotenuebersichtRepository";

export const EINGABE = "rounded-xl border border-secondary bg-background px-3 py-2 text-base";

export function NeueNotenuebersicht({ istErste }: { istErste: boolean }) {
  const [offen, setOffen] = useState(istErste);
  const [fehler, setFehler] = useState<string | null>(null);
  const [laedt, setLaedt] = useState(false);
  const router = useRouter();

  async function anlegen(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setFehler(null);
    setLaedt(true);

    try {
      const f = new FormData(e.currentTarget);
      const id = await new NotenuebersichtRepository(createClient()).anlegen(
        String(f.get("titel")).trim(),
        String(f.get("schuljahr")).trim() || null,
      );
      router.push(`/noten/${id}`);
    } catch (e) {
      setFehler((e as Error).message);
      setLaedt(false);
    }
  }

  if (!offen) {
    return (
      <button
        onClick={() => setOffen(true)}
        className="w-full rounded-2xl bg-primary px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-highlight active:scale-[0.99]"
      >
        + Neue Notenübersicht
      </button>
    );
  }

  return (
    <form onSubmit={anlegen} className="flex flex-col gap-4 rounded-2xl bg-secondary/20 p-4 shadow-sm">
      <h2 className="font-semibold">Neue Notenübersicht</h2>
      <label className="flex flex-col gap-1 text-sm">
        Titel
        <input name="titel" required maxLength={100} placeholder="z. B. Berufsschule 1. Lehrjahr" className={EINGABE} />
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Schuljahr (optional)
        <input name="schuljahr" maxLength={20} placeholder="z. B. 2026/27" className={EINGABE} />
      </label>
      {fehler && <p className="rounded-xl bg-highlight/15 px-3 py-2 text-sm">{fehler}</p>}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={laedt}
          className="flex-1 rounded-xl bg-primary px-4 py-2.5 font-semibold text-white hover:bg-highlight disabled:opacity-60"
        >
          {laedt ? "Wird angelegt…" : "Anlegen"}
        </button>
        {!istErste && (
          <button type="button" onClick={() => setOffen(false)} className="rounded-xl px-4 py-2.5 text-muted hover:bg-secondary/30">
            Abbrechen
          </button>
        )}
      </div>
    </form>
  );
}
