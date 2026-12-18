import { Suspense } from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { NachweisRepository } from "@/lib/repositories/NachweisRepository";
import { ProfilRepository } from "@/lib/repositories/ProfilRepository";
import type { Nachweis, Profil } from "@/lib/models";
import { datumAnzeigen, fehlendeWochen, heuteAlsText, kalenderwoche, datumLesen, wocheAnzeigen } from "@/lib/woche";
import { NeuerBericht, WocheNachtragen } from "@/components/berichte/NeuerBericht";
import { StatusBadge } from "@/components/berichte/StatusBadge";

async function Uebersicht() {
  await connection();
  const supabase = createClient(await cookies());

  let nachweise: Nachweis[] = [];
  let profil: Profil | null = null;
  let fehler: string | null = null;

  try {
    [nachweise, profil] = await Promise.all([
      new NachweisRepository(supabase).alleLaden(),
      new ProfilRepository(supabase).laden(),
    ]);
  } catch (e) {
    fehler = (e as Error).message;
  }

  if (fehler) {
    return <p className="rounded-2xl bg-highlight/15 p-4 text-sm">Fehler beim Laden: {fehler}</p>;
  }

  const fehlend = fehlendeWochen(
    nachweise.map((n) => n.zeitraum_von),
    heuteAlsText(),
    profil?.ausbildungsende ?? null,
  );
  const offen = nachweise.filter((n) => n.status === "offen").length;

  return (
    <>
      {profil && (
        <p className="text-muted">
          Hallo {profil.vorname}! {nachweise.length === 0
            ? "Leg deinen ersten Bericht an."
            : `${nachweise.length} Berichte, davon ${offen} offen.`}
        </p>
      )}

      <NeuerBericht istErster={nachweise.length === 0} heute={heuteAlsText()} />

      {fehlend.length > 0 && (
        <section className="rounded-2xl border border-highlight/50 bg-highlight/10 p-4">
          <h2 className="font-semibold">
            {fehlend.length === 1 ? "1 Woche fehlt noch" : `${fehlend.length} Wochen fehlen noch`}
          </h2>
          <ul className="mt-3 flex flex-col gap-2">
            {fehlend.slice(0, 5).map((montag) => (
              <li key={montag} className="flex items-center justify-between gap-3 text-sm">
                <span>{wocheAnzeigen(montag)}</span>
                <WocheNachtragen datum={montag} />
              </li>
            ))}
          </ul>
          {fehlend.length > 5 && (
            <p className="mt-2 text-xs text-muted">… und {fehlend.length - 5} ältere Wochen.</p>
          )}
        </section>
      )}

      {nachweise.length > 0 && (
        <ul className="flex flex-col gap-3">
          {nachweise.map((n) => (
            <li key={n.id}>
              <Link
                href={`/bericht/${n.id}`}
                className="flex items-center justify-between gap-3 rounded-2xl bg-secondary/20 p-4 shadow-sm transition hover:bg-secondary/35 active:scale-[0.99]"
              >
                <div>
                  <p className="font-semibold">
                    Nr. {n.nummer}
                    <span className="ml-2 text-sm font-normal text-muted">
                      KW {kalenderwoche(datumLesen(n.zeitraum_von))}
                    </span>
                  </p>
                  <p className="text-sm text-muted">
                    {datumAnzeigen(n.zeitraum_von)} – {datumAnzeigen(n.zeitraum_bis)}
                  </p>
                </div>
                <StatusBadge status={n.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-4 pt-6 pb-24 md:pb-10">
      <h1 className="text-2xl font-bold">Meine Berichte</h1>
      <Suspense fallback={<p className="text-muted">Lädt…</p>}>
        <Uebersicht />
      </Suspense>
    </main>
  );
}
