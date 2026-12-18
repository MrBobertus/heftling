import { Suspense } from "react";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { ProfilRepository } from "@/lib/repositories/ProfilRepository";
import type { Profil } from "@/lib/models";
import { ProfilFormular } from "@/components/profil/ProfilFormular";
import { KontoLoeschen } from "@/components/profil/KontoLoeschen";

async function ProfilInhalt() {
  await connection();
  const supabase = createClient(await cookies());

  let profil: Profil | null = null;
  let email: string | null = null;
  let fehler: string | null = null;

  try {
    const [geladen, { data }] = await Promise.all([
      new ProfilRepository(supabase).laden(),
      supabase.auth.getUser(),
    ]);
    profil = geladen;
    email = data.user?.email ?? null;
  } catch (e) {
    fehler = (e as Error).message;
  }

  if (fehler || !profil) {
    return <p className="rounded-2xl bg-highlight/15 p-4 text-sm">Profil konnte nicht geladen werden. {fehler}</p>;
  }

  return (
    <>
      {email && <p className="text-muted">Angemeldet als {email}</p>}
      <ProfilFormular profil={profil} />
      {email && <KontoLoeschen email={email} />}
    </>
  );
}

export default function ProfilPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 pt-6 pb-24 md:pb-10">
      <h1 className="text-2xl font-bold">Profil</h1>
      <Suspense fallback={<p className="text-muted">Lädt…</p>}>
        <ProfilInhalt />
      </Suspense>
    </main>
  );
}
