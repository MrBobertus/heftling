import type { SupabaseClient } from "@supabase/supabase-js";
import type { Nachweis } from "@/lib/models";

export class NachweisRepository {
  constructor(private supabase: SupabaseClient) {}

  // alle nachweise laden, geordnet neuste zuerst
  async alleLaden(): Promise<Nachweis[]> {
    const { data, error } = await this.supabase
      .from("nachweis")
      .select("*")
      .order("zeitraum_von", { ascending: false });

    if (error) throw new Error(error.message);
    return data ?? [];
  }

  // einen nachweis laden
  async laden(id: number): Promise<Nachweis | null> {
    const { data, error } = await this.supabase
      .from("nachweis")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return data;
  }

  // neuen nachweis anlegen, gibt die id zurück
  async anlegen(datum: string, nummer?: number): Promise<number> {
    const { data, error } = await this.supabase.rpc("nachweis_anlegen", {
      p_datum: datum,
      p_nummer: nummer ?? null,
    });

    if (error) throw new Error(error.message);
    return data as number;
  }

  // status ändern (offen / fertig)
  async statusSetzen(id: number, status: Nachweis["status"]): Promise<void> {
    const { error } = await this.supabase
      .from("nachweis")
      .update({ status })
      .eq("id", id);

    if (error) throw new Error(error.message);
  }

  // Nachweis löschen, dazugehörigen Einträge werden automatisch mitgelöscht
  async loeschen(id: number): Promise<void> {
    const { error } = await this.supabase
      .from("nachweis")
      .delete()
      .eq("id", id);

    if (error) throw new Error(error.message);
  }

  // merken, wann der Nachweis zuletzt als PDF exportiert wurde
  async alsExportiertMarkieren(id: number): Promise<void> {
    const { error } = await this.supabase
      .from("nachweis")
      .update({ exportiert_am: new Date().toISOString() })
      .eq("id", id);

    if (error) throw new Error(error.message);
  }
}