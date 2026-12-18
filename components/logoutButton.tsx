"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

export function LogoutButton() {
  const [laedt, setLaedt] = useState(false);
  const router = useRouter();

  async function ausloggen() {
    setLaedt(true);

    const supabase = createClient();
    await supabase.auth.signOut();

    router.push("/login");
    router.refresh();
  }

  return (
    <button onClick={ausloggen} disabled={laedt}>
      {laedt ? "Wird abgemeldet…" : "Abmelden"}
    </button>
  );
}