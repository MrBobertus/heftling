import type { NextRequest } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";
import { NotenuebersichtRepository } from "@/lib/repositories/NotenuebersichtRepository";
import { NoteRepository } from "@/lib/repositories/NoteRepository";
import { ProfilRepository } from "@/lib/repositories/ProfilRepository";
import { notenPdfErstellen } from "@/lib/pdf/notenPdf";

// GET /api/noten/123/pdf -> Notenübersicht als PDF
export async function GET(_request: NextRequest, ctx: RouteContext<"/api/noten/[id]/pdf">) {
  const { id: idText } = await ctx.params;
  const id = Number(idText);
  if (!Number.isInteger(id)) return new Response("Ungültige ID", { status: 400 });

  const supabase = createClient(await cookies());

  let pdf: Uint8Array;
  try {
    const [uebersicht, noten, profil] = await Promise.all([
      new NotenuebersichtRepository(supabase).laden(id),
      new NoteRepository(supabase).fuerUebersichtLaden(id),
      new ProfilRepository(supabase).laden(),
    ]);
    // RLS sorgt dafür, dass man nur eigene Übersichten bekommt
    if (!uebersicht || !profil) return new Response("Nicht gefunden", { status: 404 });
    pdf = await notenPdfErstellen(profil, uebersicht, noten);
  } catch (e) {
    return new Response(`Fehler beim Erstellen: ${(e as Error).message}`, { status: 500 });
  }

  return new Response(Buffer.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="Notenuebersicht-${id}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
