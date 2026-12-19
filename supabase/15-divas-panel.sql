-- Los rangos se asignan desde Cuentas. Nunca se obtienen de datos editables del perfil.
create function divas_private.manages_agency() returns boolean
language sql stable security definer set search_path='' as $$
  select exists(select 1 from public.divas_members where user_id = auth.uid() and active
    and (role='admin' or (role='editor' and account_title='Dueña')));
$$;
revoke all on function divas_private.manages_agency() from public, anon;
grant execute on function divas_private.manages_agency() to authenticated;

create table public.divas_profiles (
  user_id uuid primary key default auth.uid() references public.divas_members(user_id) on delete cascade,
  alias text not null default '' check(length(alias)<=60),
  country text not null default '' check(length(country)<=60),
  bio text not null default '' check(length(bio)<=350),
  schedule text not null default '' check(length(schedule)<=90),
  buzzcast text not null default '' check(length(buzzcast)<=60),
  salsa text not null default '' check(length(salsa)<=60),
  cafe text not null default '' check(length(cafe)<=60)
);
alter table public.divas_profiles enable row level security;
revoke all on public.divas_profiles from public,anon,authenticated;
grant select,insert,update on public.divas_profiles to authenticated;
create policy profile_personal on public.divas_profiles for all to authenticated
  using (user_id=(select auth.uid()) and (select divas_private.is_member()))
  with check (user_id=(select auth.uid()) and (select divas_private.is_member()));

-- Resumen limitado sin correos, credenciales, proyectos ni cuentas administrativas.
create function divas_private.panel_roster() returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
  if not divas_private.manages_agency() then raise insufficient_privilege; end if;
  return jsonb_build_object(
    'capacity',(select member_limit from public.divas_agency_settings where singleton),
    'occupied',(select count(*) from public.divas_members where active and role='editor'),
    'members',coalesce((select jsonb_agg(jsonb_build_object('name',m.display_name,'created',m.created_at,
       'active',m.active,'profile',to_jsonb(p)-'user_id') order by m.created_at desc)
      from public.divas_members m left join public.divas_profiles p using(user_id)
      where m.role='editor' and m.account_title='Emisora'),'[]'::jsonb),
    'pending',(select count(*) from public.divas_access_requests r where r.status='pending'
        and not exists(select 1 from public.divas_members where user_id=r.user_id))
  );
end;
$$;
revoke all on function divas_private.panel_roster() from public,anon;
grant execute on function divas_private.panel_roster() to authenticated;
create function public.divas_panel_roster() returns jsonb
language sql stable security invoker set search_path='' as $$ select divas_private.panel_roster() $$;
revoke all on function public.divas_panel_roster() from public,anon;
grant execute on function public.divas_panel_roster() to authenticated;

-- Conversaciones privadas. Las emisoras hablan con la agencia y las dueñas con soporte técnico.
create table public.divas_cases (
  id uuid primary key default gen_random_uuid(),
  creator uuid not null default auth.uid() references public.divas_members(user_id) on delete cascade,
  team text not null check(team in ('agency','admin')),
  subject text not null check(length(btrim(subject)) between 1 and 100),
  detail text not null check(length(btrim(detail)) between 1 and 1500),
  closed boolean not null default false,
  created_at timestamptz not null default now()
);
create index divas_cases_creator on public.divas_cases(creator,created_at desc);
create index divas_cases_queue on public.divas_cases(closed,created_at desc);
create table public.divas_replies (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.divas_cases(id) on delete cascade,
  author uuid not null default auth.uid() references public.divas_members(user_id) on delete cascade,
  body text not null check(length(btrim(body)) between 1 and 1500),
  created_at timestamptz not null default now()
);
create index divas_replies_case on public.divas_replies(case_id,created_at);
create index divas_replies_author on public.divas_replies(author);
alter table public.divas_cases enable row level security;
alter table public.divas_replies enable row level security;
revoke all on public.divas_cases,public.divas_replies from public,anon,authenticated;
grant select, insert(team,subject,detail), update(closed) on public.divas_cases to authenticated;
grant select, insert(case_id,body) on public.divas_replies to authenticated;
create policy cases_visible on public.divas_cases for select to authenticated using (
  (select divas_private.is_member()) and (creator=(select auth.uid()) or (select divas_private.is_admin())
    or (team='agency' and (select divas_private.manages_agency()))));
create policy cases_create on public.divas_cases for insert to authenticated with check (
  creator=(select auth.uid()) and (select divas_private.is_member()) and
  team=case when (select divas_private.manages_agency()) then 'admin' else 'agency' end);
create policy cases_status on public.divas_cases for update to authenticated using (
  (select divas_private.is_member()) and (creator=(select auth.uid()) or (select divas_private.is_admin())
    or (team='agency' and (select divas_private.manages_agency()))));
create policy replies_visible on public.divas_replies for select to authenticated using (
  exists(select 1 from public.divas_cases c where c.id=case_id));
create policy replies_create on public.divas_replies for insert to authenticated with check (
  author=(select auth.uid()) and exists(select 1 from public.divas_cases c where c.id=case_id and not c.closed));

-- Resolver el nombre del remitente desde la membresía, sin permitir su suplantación.
alter table public.divas_cases add column sender text not null;
alter table public.divas_replies add column sender text not null;
create function divas_private.set_sender() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
  select display_name into strict new.sender from public.divas_members where user_id=auth.uid() and active;
  return new;
end;
$$;
revoke all on function divas_private.set_sender() from public,anon,authenticated;
create trigger case_sender before insert on public.divas_cases for each row execute function divas_private.set_sender();
create trigger reply_sender before insert on public.divas_replies for each row execute function divas_private.set_sender();

-- Una sola versión publicada. Un borrador permanece local hasta pulsar Publicar.
create table public.divas_landing (
  singleton boolean primary key default true check(singleton),
  revision integer not null default 1,
  headline text not null default 'Brilla en vivo' check(length(btrim(headline)) between 1 and 22),
  signature text not null default 'con Divas' check(length(btrim(signature)) between 1 and 18),
  intro text not null default 'Te acompañamos desde tu primer live para que conectes con tu audiencia y aprendas a monetizar tus transmisiones.' check(length(btrim(intro)) between 1 and 220),
  invitation text not null default 'Escríbenos por WhatsApp y cuéntanos si ya transmites o si quieres hacer tu primer live.' check(length(btrim(invitation)) between 1 and 220),
  whatsapp text not null default '573143457935' check(whatsapp ~ '^[1-9][0-9]{6,14}$'),
  tiktok text not null default 'divass_agency' check(tiktok ~ '^[A-Za-z0-9_.]{2,24}$'),
  faq1 text not null default 'Puedes escribirnos aunque nunca hayas transmitido. Te contamos cómo funciona un live y qué necesitas para comenzar en la app que elijas.' check(length(btrim(faq1)) between 1 and 400),
  faq2 text not null default 'Cuéntanos qué tipo de contenido te gustaría hacer y desde qué país nos escribes. Te orientamos sobre BuzzCast, Salsa y Café para que puedas elegir.' check(length(btrim(faq2)) between 1 and 400),
  faq3 text not null default 'Cada app tiene sus propias condiciones. Antes de unirte, pregúntanos por los requisitos, las metas y las formas de pago de la plataforma que te interesa.' check(length(btrim(faq3)) between 1 and 400),
  buzzcast text, salsa text, cafe text
);
insert into public.divas_landing default values;
alter table public.divas_landing enable row level security;
revoke all on public.divas_landing from public,anon,authenticated;
grant select on public.divas_landing to anon,authenticated;
grant update(headline,signature,intro,invitation,whatsapp,tiktok,faq1,faq2,faq3,buzzcast,salsa,cafe)
  on public.divas_landing to authenticated;
create policy landing_published on public.divas_landing for select to anon, authenticated using (true);
create policy landing_manage on public.divas_landing for update to authenticated
  using ((select divas_private.manages_agency())) with check ((select divas_private.manages_agency()));
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
  values ('divas-guides','divas-guides',false,50000000,array['video/mp4','video/webm']);
create policy guide_upload on storage.objects for insert to authenticated with check(
  bucket_id='divas-guides' and (select divas_private.manages_agency()) and
  name ~ '^(buzzcast|salsa|cafe)/[a-f0-9-]{36}\.(mp4|webm)$');
create policy guide_manage_read on storage.objects for select to authenticated using(
  bucket_id='divas-guides' and (select divas_private.manages_agency()));
create policy guide_watch on storage.objects for select to anon using(
  bucket_id='divas-guides' and exists(select 1 from public.divas_landing l where name in(l.buzzcast,l.salsa,l.cafe)));
create policy guide_delete_old on storage.objects for delete to authenticated using(
  bucket_id='divas-guides' and (select divas_private.manages_agency()) and
  not exists(select 1 from public.divas_landing l where name in(l.buzzcast,l.salsa,l.cafe)));
create function divas_private.check_guide() returns trigger
language plpgsql security invoker set search_path='' as $$
declare app text; path text;
begin
  foreach app in array array['buzzcast','salsa','cafe'] loop
    path := to_jsonb(new)->>app;
    if path is not null and (split_part(path,'/',1)<>app or not exists(
      select 1 from storage.objects o where o.bucket_id='divas-guides' and o.name=path)) then
      raise exception 'El video no pertenece a esta plataforma o no terminó de subirse.';
    end if;
  end loop;
  new.revision:=old.revision+1;
  return new;
end;
$$;
revoke all on function divas_private.check_guide() from public,anon,authenticated;
create trigger before_publishing before update on public.divas_landing for each row execute function divas_private.check_guide();
notify pgrst, 'reload schema';
