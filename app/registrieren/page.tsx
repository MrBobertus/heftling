"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";

export default function RegistrierenPage() {
  const [fehler, setFehler] = useState<string | null>(null);
  const [hinweis, setHinweis] = useState<string | null>(null);
  const [laedt, setLaedt] = useState(false);
  const router = useRouter();

  async function registrieren(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setFehler(null);
    setHinweis(null);

    // Eingaben auslesen
    const formular = new FormData(e.currentTarget);
    const email = String(formular.get("email"));
    const passwort = String(formular.get("passwort"));
    const passwortWdh = String(formular.get("passwort_wdh"));

    // Stimmen beide Passwörter überein?
    if (passwort !== passwortWdh) {
      setFehler("Die Passwörter stimmen nicht überein.");
      return;
    }

    setLaedt(true);

    // supabase shit machen
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password: passwort,
    });

    if (error) {
      setFehler(error.message);
      setLaedt(false);
      return;
    }

    // Falls email bestätigung aktiviert
    if (!data.session) {
      setHinweis("Fast geschafft! Bitte bestätige deine E-Mail-Adresse über den Link in der Mail.");
      setLaedt(false);
      return;
    }

    // Registriert und direkt eingeloggt weil keine emailbestätigung, direkt zu einrichtung vallahi
    router.push("/einrichtung");
    router.refresh();
  }

  return (
    <main>
      <h1>Registrieren</h1>

      <form onSubmit={registrieren}>
        <div>
          <label htmlFor="email">E-Mail</label>
          <input id="email" name="email" type="email" required />
        </div>

        <div>
          <label htmlFor="passwort">Passwort</label>
          <input id="passwort" name="passwort" type="password" minLength={6} required />
        </div>

        <div>
          <label htmlFor="passwort_wdh">Passwort wiederholen</label>
          <input id="passwort_wdh" name="passwort_wdh" type="password" minLength={6} required />
        </div>

        <button type="submit" disabled={laedt}>
          {laedt ? "Wird registriert…" : "Registrieren"}
        </button>
      </form>

      {fehler && <p>{fehler}</p>}
      {hinweis && <p>{hinweis}</p>}

      <p>
        Schon ein Konto? <Link href="/login">Zum Login</Link>
      </p>
    </main>
  );
}