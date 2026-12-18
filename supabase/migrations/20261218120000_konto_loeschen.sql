-- Konto löschen
-- Ein normaler Nutzer darf auth.users nicht selbst löschen. Diese Funktion läuft deshalb
-- mit den Rechten ihres Besitzers (SECURITY DEFINER), löscht aber nur den eigenen Nutzer (auth.uid()).
-- Aufruf aus der App: supabase.rpc("konto_loeschen")

create or replace function public.konto_loeschen()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Nicht eingeloggt.';
  end if;

  -- Eigene Daten vorher löschen, falls nicht alle Fremdschlüssel "on delete cascade" haben
  delete from public.eintrag
    where nachweis_id in (select id from public.nachweis where profil_id = uid);
  delete from public.nachweis where profil_id = uid;
  delete from public.profil where id = uid;

  -- Login-Konto löschen, alles was noch daran hängt geht per Cascade mit
  delete from auth.users where id = uid;
end;
$$;

revoke all on function public.konto_loeschen() from public, anon;
grant execute on function public.konto_loeschen() to authenticated;
