import type { SupabaseClient } from "@supabase/supabase-js";
import type { Notenuebersicht } from "@/lib/models";

// braucht die tabellen aus supabase/migrations/..._notenuebersicht.sql
export class NotenuebersichtRepository {
  constructor(private supabase: SupabaseClient) {}

  // alle eigenen notenübersichten, neueste zuerst
  async alleLaden(): Promise<Notenuebersicht[]> {
    const { data, error } = await this.supabase
      .from("notenuebersicht")
      .select("*")
      .order("erstellt_am", { ascending: false });

    if (error) throw new Error(error.message);
    return data ?? [];
  }

  // eine notenübersicht laden
  async laden(id: number): Promise<Notenuebersicht | null> {
    const { data, error } = await this.supabase
      .from("notenuebersicht")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw new Error(error.message);
    return data;
  }

  // neue notenübersicht anlegen, profil_id setzt die datenbank selbst
  async anlegen(titel: string, schuljahr: string | null): Promise<number> {
    const { data, error } = await this.supabase
      .from("notenuebersicht")
      .insert({ titel, schuljahr })
      .select("id")
      .single();

    if (error) throw new Error(error.message);
    return data.id;
  }

  // titel / schuljahr ändern
  async aendern(id: number, änderungen: Partial<Pick<Notenuebersicht, "titel" | "schuljahr">>): Promise<void> {
    const { error } = await this.supabase
      .from("notenuebersicht")
      .update(änderungen)
      .eq("id", id);

    if (error) throw new Error(error.message);
  }

  // notenübersicht löschen, die noten werden automatisch mitgelöscht
  async loeschen(id: number): Promise<void> {
    const { error } = await this.supabase
      .from("notenuebersicht")
      .delete()
      .eq("id", id);

    if (error) throw new Error(error.message);
  }
}
