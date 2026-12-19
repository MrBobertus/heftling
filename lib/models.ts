export interface Nachweis {
  id: number;
  profil_id: string;
  nummer: number;
  zeitraum_von: string;
  zeitraum_bis: string;
  ausbildungsjahr: number;
  abteilung: string | null;
  status: "offen" | "fertig";
  exportiert_am: string | null;
}

export interface Profil {
  id: string;
  vorname: string;
  nachname: string;
  ausbildungsberuf: string;
  abteilung: string | null;
  ausbildungsbeginn: string;
  ausbildungsende: string | null;
  berichtsart: "woche" | "tag";
  zeiten_erfassen: boolean;
}

export interface Bereich {
  id: number;
  name: string;
}

export type ProfilDaten = Omit<Profil, "id">;

export interface Eintrag {
  id: number;
  nachweis_id: number;
  bereich_id: number;
  text: string;
  datum: string | null;
  von: string | null;
  bis: string | null;
  sortierung: number;
}

export interface NeuerEintrag {
  nachweis_id: number;
  bereich_id: number;
  text: string;
  datum?: string | null;
  von?: string | null;
  bis?: string | null;
  sortierung?: number;
}

export type EintragAenderung = Partial<Omit<NeuerEintrag, "nachweis_id">>;

export interface Notenuebersicht {
  id: number;
  profil_id: string;
  titel: string;
  schuljahr: string | null;
  erstellt_am: string;
}

export interface Note {
  id: number;
  notenuebersicht_id: number;
  fach: string;
  note: number;
  bezeichnung: string | null;
  datum: string | null;
}

export interface NeueNote {
  notenuebersicht_id: number;
  fach: string;
  note: number;
  bezeichnung?: string | null;
  datum?: string | null;
}

export type NoteAenderung = Partial<Omit<NeueNote, "notenuebersicht_id">>;
