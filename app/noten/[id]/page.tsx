import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { NotenuebersichtRepository } from "@/lib/repositories/NotenuebersichtRepository";
import { NoteRepository } from "@/lib/repositories/NoteRepository";
import type { Note, Notenuebersicht } from "@/lib/models";
import { gesamtschnitt, nachFach, schnittAnzeigen } from "@/lib/noten";
import { NoteFormular } from "@/components/noten/NoteFormular";
import { NoteZeile } from "@/components/noten/NoteZeile";
import { UebersichtBearbeiten } from "@/components/noten/UebersichtBearbeiten";

async function Uebersicht({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id: idText } = await params;
  const id = Number(idText);
  if (!Number.isInteger(id)) notFound();

  const supabase = createClient(await cookies());

  let uebersicht: Notenuebersicht | null = null;
  let noten: Note[] = [];
  let fehler: string | null = null;
  try {
    [uebersicht, noten] = await Promise.all([
      new NotenuebersichtRepository(supabase).laden(id),
      new NoteRepository(supabase).fuerUebersichtLaden(id),
    ]);
  } catch (e) {
    fehler = (e as Error).message;
  }

  if (fehler) {
    return <p className="rounded-2xl bg-highlight/15 p-4 text-sm">Fehler beim Laden: {fehler}</p>;
  }
  if (!uebersicht) notFound();

  const faecher = nachFach(noten);
  const gesamt = gesamtschnitt(faecher);

  return (
    <>
      <section className="flex flex-col gap-3 rounded-2xl bg-secondary/20 p-4 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">{uebersicht.titel}</h1>
            {uebersicht.schuljahr && <p className="text-muted">Schuljahr {uebersicht.schuljahr}</p>}
          </div>
          <div className="text-right">
            <p className="text-xs text-muted">Gesamtschnitt</p>
            <p className="text-2xl font-bold text-primary">{schnittAnzeigen(gesamt)}</p>
          </div>
        </div>
        {noten.length > 0 && (
          <a
            href={`/api/noten/${uebersicht.id}/pdf`}
            target="_blank"
            rel="noopener"
            className="rounded-xl border border-primary px-4 py-2.5 text-center font-semibold text-primary hover:bg-primary/10"
          >
            Als PDF exportieren
          </a>
        )}
      </section>

      <NoteFormular uebersichtId={uebersicht.id} faecher={faecher.map((f) => f.name)} />

      {faecher.length === 0 && <p className="text-sm text-muted">Noch keine Noten eingetragen.</p>}

      {faecher.map((fach) => (
        <section key={fach.name} className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-lg font-semibold">{fach.name}</h2>
            <span className="text-sm text-muted">
              Schnitt <span className="font-semibold text-foreground">{schnittAnzeigen(fach.schnitt)}</span>
            </span>
          </div>
          <ul className="flex flex-col gap-2">
            {fach.noten.map((note) => (
              <NoteZeile key={note.id} note={note} />
            ))}
          </ul>
        </section>
      ))}

      <UebersichtBearbeiten uebersicht={uebersicht} />
    </>
  );
}

export default function NotenuebersichtPage({ params }: PageProps<"/noten/[id]">) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 pt-6 pb-24 md:pb-10">
      <Link href="/noten" className="text-sm text-muted hover:text-primary">
        ← Alle Notenübersichten
      </Link>
      <Suspense fallback={<p className="text-muted">Lädt…</p>}>
        <Uebersicht params={params} />
      </Suspense>
    </main>
  );
}
