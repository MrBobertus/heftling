import { Suspense } from "react";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { LogoutButton } from "@/components/logoutButton";
import { BereichRepository } from "@/lib/repositories/BereichRepository";
import { ProfilRepository } from "@/lib/repositories/ProfilRepository";
import { NachweisRepository } from "@/lib/repositories/NachweisRepository";
import { EintragRepository } from "@/lib/repositories/EintragRepository";

async function Datentest() {
  await connection();
  const supabase = createClient(await cookies());

  try {
    const bereiche = await new BereichRepository(supabase).alleLaden();
    const profil = await new ProfilRepository(supabase).laden();
    const nachweise = await new NachweisRepository(supabase).alleLaden();
    const eintraege = nachweise.length > 0
      ? await new EintragRepository(supabase).fuerNachweisLaden(nachweise[0].id)
      : [];

    return <pre>{JSON.stringify({ bereiche, profil, nachweise, eintraege }, null, 2)}</pre>;
  } catch (e) {
    return <p>Fehler: {(e as Error).message}</p>;
  }
}

export default function Page() {
  return (
    <main>
      <LogoutButton />
      <Suspense fallback={<p>Lädt…</p>}>
        <Datentest />
      </Suspense>
    </main>
  );
}