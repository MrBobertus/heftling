import type { SupabaseClient } from "@supabase/supabase-js";
import type { Profil, ProfilDaten } from "@/lib/models";

export class ProfilRepository {
  constructor(private supabase: SupabaseClient) {}

  // id von user herausfinden
  private async userId(): Promise<string> {
    const { data: { user } } = await this.supabase.auth.getUser();
    if (!user) throw new Error("Nicht eingeloggt.");
    return user.id;
  }

  // eigenes profil laden
  async laden(): Promise<Profil | null> {
    const { data, error } = await this.supabase
      .from("profil")
      .select("*")
      .maybeSingle();

    if (error) throw new Error(error.message);
    return data;
  }

  // profil anlegen
  async anlegen(daten: ProfilDaten): Promise<void> {
    const id = await this.userId();
    const { error } = await this.supabase
      .from("profil")
      .insert({ id, ...daten });

    if (error) throw new Error(error.message);
  }

  // einzelne felder ändern
  async aendern(änderungen: Partial<ProfilDaten>): Promise<void> {
    const id = await this.userId();
    const { error } = await this.supabase
      .from("profil")
      .update(änderungen)
      .eq("id", id);

    if (error) throw new Error(error.message);
  }

  // eigenes konto komplett löschen (profil, nachweise, einträge und login)
  // braucht die funktion aus supabase/migrations/..._konto_loeschen.sql
  async kontoLoeschen(): Promise<void> {
    const { error } = await this.supabase.rpc("konto_loeschen");

    if (error) throw new Error(error.message);
  }
}