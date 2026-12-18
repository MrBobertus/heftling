import type { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";
import { NachweisRepository } from "@/lib/repositories/NachweisRepository";
import { EintragRepository } from "@/lib/repositories/EintragRepository";
import { BereichRepository } from "@/lib/repositories/BereichRepository";
import { ProfilRepository } from "@/lib/repositories/ProfilRepository";
import { nachweisPdfErstellen } from "@/lib/pdf/nachweisPdf";

// GET /api/nachweis/123/pdf -> Ausbildungsnachweis als PDF
export async function GET(_request: NextRequest, ctx: RouteContext<"/api/nachweis/[id]/pdf">) {
  const { id: idText } = await ctx.params;
  const id = Number(idText);
  if (!Number.isInteger(id)) return new Response("Ungültige ID", { status: 400 });

  const supabase = createClient(await cookies());
  const nachweise = new NachweisRepository(supabase);

  let pdf: Uint8Array;
  let nummer: number;
  try {
    const [nachweis, eintraege, bereiche, profil] = await Promise.all([
      nachweise.laden(id),
      new EintragRepository(supabase).fuerNachweisLaden(id),
      new BereichRepository(supabase).alleLaden(),
      new ProfilRepository(supabase).laden(),
    ]);
    // RLS sorgt dafür, dass man nur eigene Nachweise bekommt
    if (!nachweis || !profil) return new Response("Nicht gefunden", { status: 404 });

    pdf = await nachweisPdfErstellen({ profil, nachweis, bereiche, eintraege });
    nummer = nachweis.nummer;
  } catch (e) {
    return new Response(`Fehler beim Erstellen: ${(e as Error).message}`, { status: 500 });
  }

  try {
    await nachweise.alsExportiertMarkieren(id);
  } catch (e) {
    // PDF trotzdem ausliefern, nur das Datum fehlt dann
    console.error("exportiert_am konnte nicht gesetzt werden:", e);
  }

  return new Response(Buffer.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="Ausbildungsnachweis-${nummer}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
