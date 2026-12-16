import type { SupabaseClient } from "@supabase/supabase-js";
import type { Bereich } from "@/lib/models";

export class BereichRepository {
  constructor(private supabase: SupabaseClient) {}

  // Alle Bereiche in der Reihenfolge des Berichtshefts
  async alleLaden(): Promise<Bereich[]> {
    const { data, error } = await this.supabase
      .from("bereich")
      .select("*")
      .order("id");

    if (error) throw new Error(error.message);
    return data ?? [];
  }
}