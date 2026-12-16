import type { SupabaseClient } from "@supabase/supabase-js";
import type { Eintrag, NeuerEintrag, EintragAenderung } from "@/lib/models";

export class EintragRepository {
  constructor(private supabase: SupabaseClient) {}

  // alle einträge eines nachweises holen
  async fuerNachweisLaden(nachweisId: number): Promise<Eintrag[]> {
    const { data, error } = await this.supabase
      .from("eintrag")
      .select("*")
      .eq("nachweis_id", nachweisId)
      .order("bereich_id")
      .order("sortierung")
      .order("id");

    if (error) throw new Error(error.message);
    return data ?? [];
  }

  // neuen eintrag anlegen, gibt wieder id zurück
  async anlegen(eintrag: NeuerEintrag): Promise<Eintrag> {
    const { data, error } = await this.supabase
      .from("eintrag")
      .insert(eintrag)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return data;
  }

  // einzelne felder eines eintrags ändern
  async aendern(id: number, änderung: EintragAenderung): Promise<void> {
    const { error } = await this.supabase
      .from("eintrag")
      .update(änderung)
      .eq("id", id);

    if (error) throw new Error(error.message);
  }

  // Eintrag löschen
  async loeschen(id: number): Promise<void> {
    const { error } = await this.supabase
      .from("eintrag")
      .delete()
      .eq("id", id);

    if (error) throw new Error(error.message);
  }
}