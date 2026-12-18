"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { EintragRepository } from "@/lib/repositories/EintragRepository";
import { EintragFelder, felderLesen } from "@/components/berichte/EintragFelder";

// Neuen Eintrag in einem Bereich anlegen
export function EintragFormular(props: {
  nachweisId: number;
  bereichId: number;
  tage: string[];
  mitDatum: boolean;
  mitZeiten: boolean;
}) {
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
      await new EintragRepository(createClient()).anlegen({
        nachweis_id: props.nachweisId,
        bereich_id: props.bereichId,
        ...felderLesen(new FormData(form), props.mitDatum, props.mitZeiten),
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
        className="self-start rounded-full border border-dashed border-primary px-4 py-1.5 text-sm font-medium text-primary hover:bg-primary/10"
      >
        + Eintrag
      </button>
    );
  }

  return (
    <form onSubmit={speichern} className="flex flex-col gap-2">
      <EintragFelder tage={props.tage} mitDatum={props.mitDatum} mitZeiten={props.mitZeiten} />
      {fehler && <p className="text-sm">{fehler}</p>}
      <div className="flex gap-2">
        <button
          disabled={laedt}
          className="rounded-xl bg-primary px-4 py-2 font-semibold text-white hover:bg-highlight disabled:opacity-60"
        >
          {laedt ? "Speichert…" : "Hinzufügen"}
        </button>
        <button type="button" onClick={() => setOffen(false)} className="rounded-xl px-4 py-2 text-muted hover:bg-secondary/30">
          Fertig
        </button>
      </div>
    </form>
  );
}
