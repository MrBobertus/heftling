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