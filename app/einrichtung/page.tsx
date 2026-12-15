"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

export default function EinrichtungPage() {
  const [fehler, setFehler] = useState<string | null>(null);
  const [speichert, setSpeichert] = useState(false);
  const router = useRouter();

  async function speichern(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setFehler(null);
    setSpeichert(true);

    // Alle Eingaben des Formulars auf einmal auslesen
    const formular = new FormData(e.currentTarget);

    const supabase = createClient();

    // Login checken, müssen userid mappen auf profil tabelle 
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setFehler("Du bist nicht eingeloggt.");
      setSpeichert(false);
      return;
    }

    const { error } = await supabase.from("profil").insert({
      id: user.id,
      vorname: formular.get("vorname"),
      nachname: formular.get("nachname"),
      ausbildungsberuf: formular.get("ausbildungsberuf"),
      abteilung: formular.get("abteilung") || null,
      ausbildungsbeginn: formular.get("ausbildungsbeginn"),
      ausbildungsende: formular.get("ausbildungsende") || null,
      berichtsart: formular.get("berichtsart"),
      zeiten_erfassen: formular.get("zeiten_erfassen") === "on",
    });

    if (error) {
      setFehler(error.message);
      setSpeichert(false);
      return;
    }

    router.push("/");
    router.refresh();
  }

  return (
    <main>
      <h1>Ersteinrichtung</h1>
      <p>Diese Angaben erscheinen später auf jedem Ausbildungsnachweis.</p>

      <form onSubmit={speichern}>
        <div>
          <label htmlFor="vorname">Vorname</label>
          <input id="vorname" name="vorname" required />
        </div>

        <div>
          <label htmlFor="nachname">Nachname</label>
          <input id="nachname" name="nachname" required />
        </div>

        <div>
          <label htmlFor="ausbildungsberuf">Ausbildungsberuf</label>
          <input id="ausbildungsberuf" name="ausbildungsberuf" required />
        </div>

        <div>
          <label htmlFor="abteilung">Ausbildungsabteilung (optional)</label>
          <input id="abteilung" name="abteilung" />
        </div>

        <div>
          <label htmlFor="ausbildungsbeginn">Ausbildungsbeginn</label>
          <input id="ausbildungsbeginn" name="ausbildungsbeginn" type="date" required />
        </div>

        <div>
          <label htmlFor="ausbildungsende">Ausbildungsende (optional)</label>
          <input id="ausbildungsende" name="ausbildungsende" type="date" />
        </div>

        <div>
          <label htmlFor="berichtsart">Berichtsart</label>
          <select id="berichtsart" name="berichtsart" defaultValue="woche">
            <option value="woche">Wochenbericht</option>
            <option value="tag">Tagesbericht</option>
          </select>
        </div>

        <div>
          <input id="zeiten_erfassen" name="zeiten_erfassen" type="checkbox" />
          <label htmlFor="zeiten_erfassen">Uhrzeiten (von/bis) bei Tätigkeiten erfassen</label>
        </div>

        <button type="submit" disabled={speichert}>
          {speichert ? "Speichert…" : "Speichern"}
        </button>
      </form>

      {fehler && <p>{fehler}</p>}
    </main>
  );
}