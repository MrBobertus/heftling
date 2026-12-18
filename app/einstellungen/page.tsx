"use client";

import { useSyncExternalStore } from "react";
import {
  THEMES,
  abonnieren,
  auslesen,
  gespeichertLesen,
  speichern,
  zuruecksetzen,
  type Einstellungen,
} from "@/lib/einstellungen";

export default function EinstellungenPage() {
  // Beim Rendern auf dem Server gibt es kein localStorage, dort gelten die Standardwerte
  const gespeichert = useSyncExternalStore(abonnieren, gespeichertLesen, () => null);
  const einstellungen = auslesen(gespeichert);

  function aendern(aenderung: Partial<Einstellungen>) {
    speichern({ ...einstellungen, ...aenderung });
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 pt-6 pb-24 md:pb-10">
      <div>
        <h1 className="text-2xl font-bold">Einstellungen</h1>
        <p className="text-sm text-muted">Werden nur auf diesem Gerät gespeichert.</p>
      </div>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 text-lg font-semibold">Farbschema</legend>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {THEMES.map((theme) => {
            const aktiv = einstellungen.theme === theme.wert;
            return (
              <label
                key={theme.wert}
                className={`flex cursor-pointer flex-col gap-2 rounded-2xl border-2 p-3 transition ${
                  aktiv ? "border-primary bg-secondary/25" : "border-transparent bg-secondary/15 hover:bg-secondary/25"
                }`}
              >
                <input
                  type="radio"
                  name="theme"
                  value={theme.wert}
                  checked={aktiv}
                  onChange={() => aendern({ theme: theme.wert })}
                  className="sr-only"
                />
                <span className="flex overflow-hidden rounded-lg border border-black/10">
                  {theme.farben.map((farbe) => (
                    <span key={farbe} className="h-8 flex-1" style={{ background: farbe }} />
                  ))}
                </span>
                <span className="text-sm font-medium">{theme.name}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 text-lg font-semibold">Schriftgröße</legend>
        <div className="flex gap-2">
          {(["normal", "gross"] as const).map((schrift) => (
            <label
              key={schrift}
              className={`cursor-pointer rounded-full border px-4 py-2 text-sm font-medium ${
                einstellungen.schrift === schrift ? "border-primary bg-primary text-white" : "border-secondary"
              }`}
            >
              <input
                type="radio"
                name="schrift"
                value={schrift}
                checked={einstellungen.schrift === schrift}
                onChange={() => aendern({ schrift })}
                className="sr-only"
              />
              {schrift === "normal" ? "Normal" : "Groß"}
            </label>
          ))}
        </div>
      </fieldset>

      <button
        onClick={zuruecksetzen}
        className="self-start rounded-xl border border-primary px-4 py-2 text-sm font-semibold text-primary hover:bg-primary/10"
      >
        Auf Standard zurücksetzen
      </button>
    </main>
  );
}
