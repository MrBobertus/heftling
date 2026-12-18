import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { NachweisRepository } from "@/lib/repositories/NachweisRepository";
import { EintragRepository } from "@/lib/repositories/EintragRepository";
import { BereichRepository } from "@/lib/repositories/BereichRepository";
import { ProfilRepository } from "@/lib/repositories/ProfilRepository";
import type { Bereich, Eintrag, Nachweis, Profil } from "@/lib/models";
import { datumAlsText, datumAnzeigen, datumLesen, kalenderwoche, tageAddieren } from "@/lib/woche";
import { StatusBadge } from "@/components/berichte/StatusBadge";
import { StatusUmschalter } from "@/components/berichte/StatusUmschalter";
import { BerichtLoeschen } from "@/components/berichte/BerichtLoeschen";
import { EintragFormular } from "@/components/berichte/EintragFormular";
import { EintragZeile } from "@/components/berichte/EintragZeile";

async function Bericht({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id: idText } = await params;
  const id = Number(idText);
  if (!Number.isInteger(id)) notFound();

  const supabase = createClient(await cookies());

  let nachweis: Nachweis | null = null;
  let eintraege: Eintrag[] = [];
  let bereiche: Bereich[] = [];
  let profil: Profil | null = null;
  let fehler: string | null = null;

  try {
    [nachweis, eintraege, bereiche, profil] = await Promise.all([
      new NachweisRepository(supabase).laden(id),
      new EintragRepository(supabase).fuerNachweisLaden(id),
      new BereichRepository(supabase).alleLaden(),
      new ProfilRepository(supabase).laden(),
    ]);
  } catch (e) {
    fehler = (e as Error).message;
  }

  if (fehler) {
    return <p className="rounded-2xl bg-highlight/15 p-4 text-sm">Fehler beim Laden: {fehler}</p>;
  }
  if (!nachweis) notFound();

  // Tage der Woche (Mo–Fr) für Tagesberichte
  const montag = datumLesen(nachweis.zeitraum_von);
  const tage = [0, 1, 2, 3, 4].map((i) => datumAlsText(tageAddieren(montag, i)));
  const mitDatum = profil?.berichtsart === "tag";
  const mitZeiten = profil?.zeiten_erfassen ?? false;

  return (
    <>
      <section className="flex flex-col gap-3 rounded-2xl bg-secondary/20 p-4 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Bericht Nr. {nachweis.nummer}</h1>
            <p className="text-muted">
              KW {kalenderwoche(montag)} · {datumAnzeigen(nachweis.zeitraum_von)} – {datumAnzeigen(nachweis.zeitraum_bis)}
            </p>
          </div>
          <StatusBadge status={nachweis.status} />
        </div>
        <dl className="grid grid-cols-2 gap-2 text-sm">
          <div>
            <dt className="text-muted">Ausbildungsjahr</dt>
            <dd className="font-medium">{nachweis.ausbildungsjahr}.</dd>
          </div>
          <div>
            <dt className="text-muted">Abteilung</dt>
            <dd className="font-medium">{nachweis.abteilung ?? "–"}</dd>
          </div>
        </dl>
        <StatusUmschalter id={nachweis.id} status={nachweis.status} />
        <a
          href={`/api/nachweis/${nachweis.id}/pdf`}
          target="_blank"
          rel="noopener"
          className="rounded-xl border border-primary px-4 py-2.5 text-center font-semibold text-primary hover:bg-primary/10"
        >
          Als PDF exportieren
        </a>
        {nachweis.exportiert_am && (
          <p className="text-xs text-muted">
            Zuletzt exportiert am {datumAnzeigen(nachweis.exportiert_am)}. Nach Änderungen bitte neu ausdrucken.
          </p>
        )}
      </section>

      {bereiche.map((bereich) => {
        const liste = eintraege.filter((e) => e.bereich_id === bereich.id);
        return (
          <section key={bereich.id} className="flex flex-col gap-3">
            <h2 className="text-lg font-semibold">{bereich.name}</h2>
            {liste.length === 0 && <p className="text-sm text-muted">Noch keine Einträge.</p>}
            {liste.length > 0 && (
              <ul className="flex flex-col gap-2">
                {liste.map((eintrag) => (
                  <EintragZeile key={eintrag.id} eintrag={eintrag} tage={tage} mitDatum={mitDatum} mitZeiten={mitZeiten} />
                ))}
              </ul>
            )}
            <EintragFormular
              nachweisId={nachweis.id}
              bereichId={bereich.id}
              tage={tage}
              mitDatum={mitDatum}
              mitZeiten={mitZeiten}
            />
          </section>
        );
      })}

      <BerichtLoeschen id={nachweis.id} nummer={nachweis.nummer} />
    </>
  );
}

export default function BerichtPage({ params }: PageProps<"/bericht/[id]">) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 pt-6 pb-24 md:pb-10">
      <Link href="/" className="text-sm text-muted hover:text-primary">
        ← Alle Berichte
      </Link>
      <Suspense fallback={<p className="text-muted">Lädt…</p>}>
        <Bericht params={params} />
      </Suspense>
    </main>
  );
}
