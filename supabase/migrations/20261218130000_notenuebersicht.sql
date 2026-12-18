-- Notenübersicht: mehrere Übersichten pro Nutzer (z. B. pro Schuljahr), darin beliebig viele Noten.
-- Jeder sieht und ändert nur seine eigenen Daten (RLS). Löschen einer Übersicht löscht ihre Noten mit,
-- Löschen des Profils löscht alle Übersichten.

create table public.notenuebersicht (
  id bigint generated always as identity primary key,
  profil_id uuid not null default auth.uid() references public.profil (id) on delete cascade,
  titel text not null check (char_length(trim(titel)) between 1 and 100),
  schuljahr text check (schuljahr is null or char_length(schuljahr) <= 20),
  erstellt_am timestamptz not null default now()
);

create table public.note (
  id bigint generated always as identity primary key,
  notenuebersicht_id bigint not null references public.notenuebersicht (id) on delete cascade,
  fach text not null check (char_length(trim(fach)) between 1 and 100),
  note numeric(2, 1) not null check (note >= 1 and note <= 6),
  bezeichnung text check (bezeichnung is null or char_length(bezeichnung) <= 100),
  datum date
);

create index notenuebersicht_profil_id_idx on public.notenuebersicht (profil_id);
create index note_notenuebersicht_id_idx on public.note (notenuebersicht_id);

alter table public.notenuebersicht enable row level security;
alter table public.note enable row level security;

create policy "Eigene Notenübersichten" on public.notenuebersicht
  for all to authenticated
  using (profil_id = (select auth.uid()))
  with check (profil_id = (select auth.uid()));

create policy "Noten der eigenen Notenübersichten" on public.note
  for all to authenticated
  using (exists (
    select 1 from public.notenuebersicht u
    where u.id = notenuebersicht_id and u.profil_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.notenuebersicht u
    where u.id = notenuebersicht_id and u.profil_id = (select auth.uid())
  ));

grant select, insert, update, delete on public.notenuebersicht to authenticated;
grant select, insert, update, delete on public.note to authenticated;
