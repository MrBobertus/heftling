"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { NoteRepository } from "@/lib/repositories/NoteRepository";
import { NoteFelder, noteLesen } from "@/components/noten/NoteFelder";

export function NoteFormular({ uebersichtId, faecher }: { uebersichtId: number; faecher: string[] }) {
  const [offen, setOffen] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const [laedt, setLaedt] = useState(false);
  const router = useRouter();

  async function speichern(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setFehler(null);
    setLaedt(true);
    try {
      await new NoteRepository(createClient()).anlegen({
        notenuebersicht_id: uebersichtId,
        ...noteLesen(new FormData(form)),
      });
      form.reset();
      router.refresh();
    } catch (e) {
      setFehler((e as Error).message);
    } finally {
      setLaedt(false);
    }
  }

  if (!offen) {
    return (
      <button
        onClick={() => setOffen(true)}
        className="w-full rounded-2xl bg-primary px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-highlight active:scale-[0.99]"
      >
        + Note eintragen
      </button>
    );
  }

  return (
    <form onSubmit={speichern} className="flex flex-col gap-3 rounded-2xl bg-secondary/20 p-4 shadow-sm">
      <h2 className="font-semibold">Note eintragen</h2>
      <NoteFelder faecher={faecher} />
      {fehler && <p className="rounded-xl bg-highlight/15 px-3 py-2 text-sm">{fehler}</p>}
      <div className="flex gap-2">
        <button disabled={laedt} className="flex-1 rounded-xl bg-primary px-4 py-2.5 font-semibold text-white hover:bg-highlight disabled:opacity-60">
          {laedt ? "Speichert…" : "Hinzufügen"}
        </button>
        <button type="button" onClick={() => setOffen(false)} className="rounded-xl px-4 py-2.5 text-muted hover:bg-secondary/30">
          Fertig
        </button>
      </div>
    </form>
  );
}
