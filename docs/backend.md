# Backend-Doku Meow Meow

**Hier steht, wie ihr im Frontend an die Daten aus der Datenbank kommt und so.**
**Keine Gewährleistung dass das Backend funktioniert ^^**

---


## Projektstruktur

```
components/       hier würde ich Elemente reinballern, die man auf mehreren Seiten verwendet  z.B. logout Button
lib/models.ts     einfach im Prinzip daten klassen
lib/repositories/ hier holt und speichert ihr Daten
utils/supabase/   Verbindung zur Datenbank (nicht ändern)
proxy.ts          prüft ob jemand eingeloggt ist (nicht ändern)
```

---

## Server oder Browser?

Ich weiß nicht wer sich das ausgedacht hat, aber anscheinend muss man auf jeder Datei unterscheiden
ob die Datei pur zum Anzeigen von Daten ist, oder ob man auch user interactions hat und post requests sendet.
**was ein scheiß**


Mit `"use client"` sagt man bruder du musst auf **Klicks oder Eingaben** reagieren.
Ohne `"use client"` ist nur **Daten anzeigen**.

---

### Und wenn eine Seite beides braucht?

Dann kommt das Formular in eine eigene Datei in `components/` (mit `"use client"`)
und wird in die Seite (ohne `"use client"`) einfach eingebaut. Für den User ist es eine Seite,
im Code sind es halt zwei Dateien.

### Datenbankverbindung

Je nachdem, wo die Datei läuft, holt man sich die Verbindung anders:

```tsx
// ohne "use client"
import { createClient } from "@/utils/supabase/server";
const supabase = createClient(await cookies());

// mit "use client"
import { createClient } from "@/utils/supabase/client";
const supabase = createClient();
```

## Vorlage: Daten anzeigen

```tsx
import { Suspense } from "react";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { NachweisRepository } from "@/lib/repositories/NachweisRepository";

async function Liste() {
  await connection();
  const supabase = createClient(await cookies());

  try {
    const nachweise = await new NachweisRepository(supabase).alleLaden();
    return <ul>{nachweise.map((n) => <li key={n.id}>Nr. {n.nummer}</li>)}</ul>;
  } catch (e) {
    return <p>Fehler: {(e as Error).message}</p>;
  }
}

export default function Page() {
  return (
    <Suspense fallback={<p>Lädt…</p>}>
      <Liste />
    </Suspense>
  );
}
```

**`await connection()`** muss als erste Zeile reingeballert werden, wenn Nutzerdaten geladen werden. Sonst versucht Next.js, die Seite schon vorher fertig zu bauen (warum auch immer, ich heule gleich), bevor jemand sie aufruft. Das geht nicht, weil jeder Nutzer andere Daten sieht, und es gibt Fehler wie „Blocking Route“.

**`createClient(await cookies())`** baut die Verbindung zur Datenbank. In den Cookies steckt der Login vom Nutzer. Den gibt man mit, damit die Datenbank weiß, wer fragt  und nur seine Daten rausgibt.

**`return <ul>{nachweise.map((n) => <li key={n.id}>Nr. {n.nummer}</li>)}</ul>;`** foreach Schleife (fraagt mich nicht über die syntax)

---

## Vorlage: Daten speichern

```tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { EintragRepository } from "@/lib/repositories/EintragRepository";

export function NeuerEintrag({ nachweisId }: { nachweisId: number }) {
  const [fehler, setFehler] = useState<string | null>(null);
  const [laedt, setLaedt] = useState(false);
  const router = useRouter();

  async function speichern(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setFehler(null);
    setLaedt(true);

    try {
      const daten = new FormData(form);
      await new EintragRepository(createClient()).anlegen({
        nachweis_id: nachweisId,
        bereich_id: Number(daten.get("bereich")),
        text: String(daten.get("text")),
      });
      form.reset();
      router.refresh();
    } catch (e) {
      setFehler((e as Error).message);
    } finally {
      setLaedt(false);
    }
  }

  return (
    <form onSubmit={speichern}>
      <select name="bereich" defaultValue="1">
        <option value="1">Betrieb</option>
        <option value="2">Unterweisungen</option>
        <option value="3">Berufsschule</option>
      </select>
      <input name="text" required />
      <button disabled={laedt}>{laedt ? "Speichert…" : "Hinzufügen"}</button>
      {fehler && <p>{fehler}</p>}
    </form>
  );
}
```

**`useState`** damit kannst du variablen anlegen, die bei änderungen den browser quasi informieren z.B. den text neu zu rendern, in einem html element was die variable hat. eigentlich ziemlich cool, wünschte das gäbs in asp.net so einfach wies hier ist.

**`e.preventDefault()`** verhindert das standardverhalten, dass nach dem form submit die seite neu lädt, wir wollen das selber steuern.

**`createClient()`** ohne Cookies, weil die Datei im Browser läuft und der Login dort sowieso bekannt ist.

**`router.refresh()`** lädt die Daten auf der Seite neu, damit der neue Eintrag sofort erscheint.

**`finally`** läuft immer und gibt den Button wieder frei.

---
## Repositories

Vor jeden Aufruf kommt ein `await`. 

```tsx
const nachweise = await new NachweisRepository(supabase).alleLaden();
```

### BereichRepository
| Methode | Was sie macht | Rückgabe |
|---|---|---|
| `alleLaden()` | alle Bereiche (Betrieb, Unterweisungen, Berufsschule) | Liste |

### ProfilRepository
| Methode | Was sie macht | Rückgabe |
|---|---|---|
| `laden()` | eigenes Profil | Profil oder `null` |
| `anlegen(daten)` | Profil anlegen | nichts |
| `aendern(aenderungen)` | nur die übergebenen Felder ändern, z. B. `{ abteilung: "EDV" }` | nichts |

### NachweisRepository
| Methode | Was sie macht | Rückgabe |
|---|---|---|
| `alleLaden()` | alle eigenen Nachweise, neueste zuerst | Liste |
| `laden(id)` | ein Nachweis | Nachweis oder `null` |
| `anlegen(datum, nummer?)` | neuer Nachweis. Irgendein Tag der Woche reicht, der Rest wird berechnet. `nummer` nur beim allerersten Nachweis. | neue id |
| `statusSetzen(id, status)` | `"offen"` oder `"fertig"` | nichts |
| `loeschen(id)` | löscht den Nachweis samt Einträgen | nichts |

### EintragRepository
| Methode | Was sie macht | Rückgabe |
|---|---|---|
| `fuerNachweisLaden(nachweisId)` | alle Einträge eines Nachweises, nach Bereich sortiert | Liste |
| `anlegen(eintrag)` | neuer Eintrag. Pflicht: `nachweis_id`, `bereich_id`, `text` | der Eintrag mit id |
| `aendern(id, aenderungen)` | nur die übergebenen Felder ändern | nichts |
| `loeschen(id)` | Eintrag löschen | nichts |

---

## Wie die Daten aussehen

```
Bereich   id, name
Profil    id, vorname, nachname, ausbildungsberuf, abteilung, ausbildungsbeginn, ausbildungsende, berichtsart
Nachweis  id, profil_id, nummer, zeitraum_von, zeitraum_bis, ausbildungsjahr, abteilung, status, exportiert_am
Eintrag   id, nachweis_id, bereich_id, text, datum, sortierung
```

`abteilung`, `ausbildungsende`, `exportiert_am` und `datum` können `null` sein.

---

## 7. Login und fertige Seiten

`proxy.ts` macht bimm bamm boom vor jeder Seite und frägt, ob jemand eingeloggt ist, und schickt ihn sonst zu `/login`. Wer noch kein profil hat landet auf `/einrichtung`. 

Fallss seiten hinzukommen sollten, die man auch ohne login erreichen soll, bei `utils\supabase\middleware.ts` in `OEFFENTLICHE_SEITEN` hinzufügen.

---


