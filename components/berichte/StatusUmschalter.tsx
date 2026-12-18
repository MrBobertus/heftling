"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { NachweisRepository } from "@/lib/repositories/NachweisRepository";
import type { Nachweis } from "@/lib/models";

export function StatusUmschalter({ id, status }: { id: number; status: Nachweis["status"] }) {
  const [laedt, setLaedt] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const router = useRouter();
  const neu = status === "offen" ? "fertig" : "offen";

  async function umschalten() {
    setLaedt(true);
    setFehler(null);
    try {
      await new NachweisRepository(createClient()).statusSetzen(id, neu);
      router.refresh();
    } catch (e) {
      setFehler((e as Error).message);
    } finally {
      setLaedt(false);
    }
  }

  return (
    <div>
      <button
        onClick={umschalten}
        disabled={laedt}
        className={`w-full rounded-xl px-4 py-2.5 font-semibold transition disabled:opacity-60 ${
          neu === "fertig"
            ? "bg-primary text-white hover:bg-highlight"
            : "border border-primary text-primary hover:bg-primary/10"
        }`}
      >
        {laedt ? "Speichert…" : neu === "fertig" ? "Als fertig markieren" : "Wieder öffnen"}
      </button>
      {fehler && <p className="mt-2 text-sm">{fehler}</p>}
    </div>
  );
}
