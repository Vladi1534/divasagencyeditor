-- Ejecutar una vez tras instalar las cuentas de Divas. No modifica cuentas ni proyectos.
-- Solo se guardan el día en Santiago y su total acumulado.
create schema divas_traffic;
revoke all on schema divas_traffic from public, anon, authenticated;
grant usage on schema divas_traffic to anon, authenticated;

create table divas_traffic.daily (
  day_cl date primary key,
  visits bigint not null check (visits > 0)
);
alter table divas_traffic.daily enable row level security;
revoke all on divas_traffic.daily from public, anon, authenticated;
grant select on divas_traffic.daily to authenticated;
create policy divas_read_traffic_as_admin on divas_traffic.daily
  for select to authenticated using ((select divas_private.is_admin()));

-- Única escritura, sin argumentos, id ni fecha proporcionada por el visitante.
-- El control de origen descarta usos accidentales. No es una prueba de identidad.
create function divas_traffic.increment_home()
returns void language plpgsql volatile security definer set search_path = ''
as $$
declare
  origin text := nullif(current_setting('request.headers', true), '')::jsonb ->> 'origin';
begin
  if current_setting('role', true) is distinct from 'anon' or auth.uid() is not null
     or current_setting('request.method', true) is distinct from 'POST'
     or origin is null or origin not in (
       'https://divas-agency.com', 'https://www.divas-agency.com',
       'https://divasagencyeditor.v-jimenez-moroni.workers.dev'
     ) then
    raise exception 'Solicitud no permitida' using errcode = '42501';
  end if;
  insert into divas_traffic.daily as d (day_cl, visits)
    values ((statement_timestamp() at time zone 'America/Santiago')::date, 1)
    on conflict (day_cl) do update set visits = d.visits + 1;
end;
$$;
revoke all on function divas_traffic.increment_home() from public, anon, authenticated;
grant execute on function divas_traffic.increment_home() to anon;

create function public.divas_home_visit()
returns void language sql volatile security invoker set search_path = ''
as $$ select divas_traffic.increment_home() $$;
revoke all on function public.divas_home_visit() from public, anon, authenticated;
grant execute on function public.divas_home_visit() to anon;

create function public.divas_home_stats()
returns jsonb language plpgsql stable security invoker set search_path = ''
as $$
declare
  today_cl date := (statement_timestamp() at time zone 'America/Santiago')::date;
begin
  if not divas_private.is_admin() then
    raise exception 'Solo administración' using errcode = '42501';
  end if;
  return (select jsonb_build_object(
    'today', coalesce(sum(visits) filter (where day_cl = today_cl), 0),
    'last7', coalesce(sum(visits) filter (where day_cl between today_cl - 6 and today_cl), 0),
    'total', coalesce(sum(visits), 0)
  ) from divas_traffic.daily);
end;
$$;
revoke all on function public.divas_home_stats() from public, anon, authenticated;
grant execute on function public.divas_home_stats() to authenticated;
notify pgrst, 'reload schema';
