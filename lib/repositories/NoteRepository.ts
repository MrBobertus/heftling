import type { SupabaseClient } from "@supabase/supabase-js";
import type { Note, NeueNote, NoteAenderung } from "@/lib/models";

export class NoteRepository {
  constructor(private supabase: SupabaseClient) {}

  // alle noten einer notenübersicht, nach fach sortiert
  async fuerUebersichtLaden(notenuebersichtId: number): Promise<Note[]> {
    const { data, error } = await this.supabase
      .from("note")
      .select("*")
      .eq("notenuebersicht_id", notenuebersichtId)
      .order("fach")
      .order("datum", { nullsFirst: true })
      .order("id");

    if (error) throw new Error(error.message);
    // numeric kommt je nach einstellung als text zurück
    return (data ?? []).map((n) => ({ ...n, note: Number(n.note) }));
  }

  // neue note anlegen
  async anlegen(note: NeueNote): Promise<Note> {
    const { data, error } = await this.supabase
      .from("note")
      .insert(note)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return { ...data, note: Number(data.note) };
  }

  // einzelne felder einer note ändern
  async aendern(id: number, änderung: NoteAenderung): Promise<void> {
    const { error } = await this.supabase
      .from("note")
      .update(änderung)
      .eq("id", id);

    if (error) throw new Error(error.message);
  }

  // note löschen
  async loeschen(id: number): Promise<void> {
    const { error } = await this.supabase
      .from("note")
      .delete()
      .eq("id", id);

    if (error) throw new Error(error.message);
  }
}
