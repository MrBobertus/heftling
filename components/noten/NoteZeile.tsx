"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { NoteRepository } from "@/lib/repositories/NoteRepository";
import type { Note } from "@/lib/models";
import { datumAnzeigen, noteAnzeigen } from "@/lib/noten";
import { NoteFelder, noteLesen } from "@/components/noten/NoteFelder";

// Eine Note: anzeigen, ändern, löschen
export function NoteZeile({ note }: { note: Note }) {
  const [modus, setModus] = useState<"anzeigen" | "aendern" | "loeschen">("anzeigen");
  const [fehler, setFehler] = useState<string | null>(null);
  const [laedt, setLaedt] = useState(false);
  const router = useRouter();

  async function ausfuehren(aktion: () => Promise<void>) {
    setFehler(null);
    setLaedt(true);
    try {
      await aktion();
      setModus("anzeigen");
      router.refresh();
    } catch (e) {
      setFehler((e as Error).message);
    } finally {
      setLaedt(false);
    }
  }

  function speichern(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const daten = new FormData(e.currentTarget);
    ausfuehren(() => new NoteRepository(createClient()).aendern(note.id, noteLesen(daten)));
  }

  if (modus === "aendern") {
    return (
      <li>
        <form onSubmit={speichern} className="flex flex-col gap-2 rounded-xl bg-secondary/15 p-3">
          <NoteFelder note={note} faecher={[]} />
          {fehler && <p className="text-sm">{fehler}</p>}
          <div className="flex gap-2">
            <button disabled={laedt} className="rounded-xl bg-primary px-4 py-2 font-semibold text-white disabled:opacity-60">
              {laedt ? "Speichert…" : "Speichern"}
            </button>
            <button type="button" onClick={() => setModus("anzeigen")} className="rounded-xl px-4 py-2 text-muted hover:bg-secondary/30">
              Abbrechen
            </button>
          </div>
        </form>
      </li>
    );
  }

  const info = [note.bezeichnung, note.datum ? datumAnzeigen(note.datum) : null].filter(Boolean).join(" · ");

  return (
    <li className="flex items-center gap-3 rounded-xl bg-secondary/15 p-3">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-lg font-bold text-white">
        {noteAnzeigen(note.note)}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm">{info || "Note"}</p>
        {modus === "loeschen" ? (
          <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
            <span>Löschen?</span>
            <button
              disabled={laedt}
              onClick={() => ausfuehren(() => new NoteRepository(createClient()).loeschen(note.id))}
              className="rounded-full bg-highlight px-3 py-0.5 font-semibold text-white disabled:opacity-60"
            >
              Ja
            </button>
            <button onClick={() => setModus("anzeigen")} className="rounded-full px-3 py-0.5 text-muted hover:bg-secondary/30">
              Nein
            </button>
          </div>
        ) : (
          <div className="flex gap-3 text-sm text-muted">
            <button onClick={() => setModus("aendern")} className="hover:text-primary">Ändern</button>
            <button onClick={() => setModus("loeschen")} className="hover:text-primary">Löschen</button>
          </div>
        )}
        {fehler && <p className="text-sm">{fehler}</p>}
      </div>
    </li>
  );
}
