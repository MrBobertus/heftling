import { Suspense } from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { NotenuebersichtRepository } from "@/lib/repositories/NotenuebersichtRepository";
import type { Notenuebersicht } from "@/lib/models";
import { NeueNotenuebersicht } from "@/components/noten/NeueNotenuebersicht";

async function Liste() {
  await connection();
  const supabase = createClient(await cookies());

  let uebersichten: Notenuebersicht[] = [];
  let fehler: string | null = null;
  try {
    uebersichten = await new NotenuebersichtRepository(supabase).alleLaden();
  } catch (e) {
    fehler = (e as Error).message;
  }

  if (fehler) {
    return <p className="rounded-2xl bg-highlight/15 p-4 text-sm">Fehler beim Laden: {fehler}</p>;
  }

  return (
    <>
      <NeueNotenuebersicht istErste={uebersichten.length === 0} />
      {uebersichten.length > 0 && (
        <ul className="flex flex-col gap-3">
          {uebersichten.map((u) => (
            <li key={u.id}>
              <Link
                href={`/noten/${u.id}`}
                className="flex items-center justify-between gap-3 rounded-2xl bg-secondary/20 p-4 shadow-sm transition hover:bg-secondary/35 active:scale-[0.99]"
              >
                <span className="font-semibold">{u.titel}</span>
                {u.schuljahr && <span className="text-sm text-muted">{u.schuljahr}</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function NotenPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-4 pt-6 pb-24 md:pb-10">
      <h1 className="text-2xl font-bold">Notenübersicht</h1>
      <Suspense fallback={<p className="text-muted">Lädt…</p>}>
        <Liste />
      </Suspense>
    </main>
  );
}
