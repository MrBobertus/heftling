import { Suspense } from "react";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";
import { connection } from "next/server";
import { LogoutButton } from "@/components/logoutButton";

async function BereichListe() {
  await connection();
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const { data, error } = await supabase.from("bereich").select();

  return <pre>{JSON.stringify({ data, error }, null, 2)}</pre>;
}

// Die Seite selbst lädt nichts, sie zeigt erst den Platzhalter
export default function Page() {
  return (
   <main>
      <LogoutButton />
      <Suspense fallback={<p>Lädt…</p>}>
        <BereichListe />
      </Suspense>
    </main>
  );
}