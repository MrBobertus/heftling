// Einstellungen werden nur im Browser (localStorage) gespeichert, nicht in der Datenbank.

export const SPEICHER_KEY = "heftling-einstellungen";

export const THEMES = [
  { wert: "standard", name: "Standard", farben: ["#ffdec6", "#e07a2f", "#e6a475"] },
  { wert: "dark", name: "Dunkel", farben: ["#27221e", "#e07a2f", "#5a4636"] },
  { wert: "cat", name: "Katze", farben: ["#efe9e4", "#8a6d5a", "#cbb8a9"] },
  { wert: "nature", name: "Natur", farben: ["#e7f1df", "#4f7d3a", "#a9c79a"] },
  { wert: "water", name: "Wasser", farben: ["#dff0f7", "#2a7ab0", "#94c6e0"] },
  { wert: "kittycat", name: "Kittycat", farben: ["#ffe4ef", "#d6528a", "#f2a7c6"] },
] as const;

export type Theme = (typeof THEMES)[number]["wert"];
export type Schrift = "normal" | "gross";

export interface Einstellungen {
  theme: Theme;
  schrift: Schrift;
}

export const STANDARD: Einstellungen = { theme: "standard", schrift: "normal" };

// Gespeicherten Text in Einstellungen umwandeln, Unbekanntes wird ignoriert
export function auslesen(text: string | null): Einstellungen {
  try {
    const roh = JSON.parse(text ?? "{}");
    return {
      theme: THEMES.some((t) => t.wert === roh.theme) ? roh.theme : STANDARD.theme,
      schrift: roh.schrift === "gross" ? "gross" : STANDARD.schrift,
    };
  } catch {
    return STANDARD;
  }
}

export function gespeichertLesen(): string | null {
  try {
    return localStorage.getItem(SPEICHER_KEY);
  } catch {
    return null;
  }
}

// Einstellungen auf <html> setzen, wirkt sofort ohne Neuladen
export function anwenden(einstellungen: Einstellungen) {
  const html = document.documentElement;
  if (einstellungen.theme === "standard") html.removeAttribute("data-theme");
  else html.setAttribute("data-theme", einstellungen.theme);
  if (einstellungen.schrift === "gross") html.setAttribute("data-schrift", "gross");
  else html.removeAttribute("data-schrift");
}

const EVENT = "heftling-einstellungen";

export function speichern(einstellungen: Einstellungen) {
  localStorage.setItem(SPEICHER_KEY, JSON.stringify(einstellungen));
  anwenden(einstellungen);
  window.dispatchEvent(new Event(EVENT));
}

export function zuruecksetzen() {
  localStorage.removeItem(SPEICHER_KEY);
  anwenden(STANDARD);
  window.dispatchEvent(new Event(EVENT));
}

// Für useSyncExternalStore: bei Änderungen (auch aus anderen Tabs) Bescheid geben
export function abonnieren(callback: () => void) {
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

// Läuft im <head> vor dem ersten Zeichnen, damit nicht kurz das falsche Theme aufblitzt
export const EINSTELLUNGEN_SKRIPT = `(function(){try{var e=JSON.parse(localStorage.getItem("${SPEICHER_KEY}")||"{}"),h=document.documentElement;if(e.theme&&e.theme!=="standard")h.setAttribute("data-theme",e.theme);if(e.schrift==="gross")h.setAttribute("data-schrift","gross")}catch(x){}})()`;
