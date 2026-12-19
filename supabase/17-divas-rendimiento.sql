-- Comparar solo las emisoras de Divas. Ningún vínculo por nombre o correo con otra agencia.
create or replace function divas_private.panel_roster() returns jsonb
language plpgsql stable security definer set search_path='' as $$
begin
  if not divas_private.manages_agency() then raise insufficient_privilege; end if;
  return jsonb_build_object(
    'capacity',(select member_limit from public.divas_agency_settings where singleton),
    'occupied',(select count(*) from public.divas_members where active and role='editor'),
    'members',coalesce((select jsonb_agg(jsonb_build_object('id',m.user_id,'name',m.display_name,'created',m.created_at,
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

create table public.divas_days(
  user_id uuid not null default auth.uid() references public.divas_members(user_id) on delete cascade,
  app text not null check(app in ('buzzcast','salsa','cafe')),
  day date not null check(day >= date '2000-01-01' and day <= (now() at time zone 'America/Santiago')::date),
  minutes integer not null check(minutes between 0 and 1440),
  coins integer not null check(coins between 0 and 999999999),
  pv integer not null default 0 check(pv between 0 and 999999999 and (pv=0 or app='buzzcast')),
  check(minutes+coins+pv>0),
  primary key(user_id,app,day)
);
create index divas_team_days on public.divas_days(app,day);
create table public.divas_goals(
  user_id uuid not null default auth.uid() references public.divas_members(user_id) on delete cascade,
  app text not null check(app in ('buzzcast','salsa','cafe')),
  month date not null check(extract(day from month)=1 and month between date '2000-01-01' and date '2100-12-01'),
  coins integer not null check(coins between 0 and 999999999),
  hours integer not null check(hours between 0 and 744),
  primary key(user_id,app,month)
);
create index divas_team_goals on public.divas_goals(app,month);
alter table public.divas_days enable row level security;
alter table public.divas_goals enable row level security;
revoke all on public.divas_days,public.divas_goals from public,anon,authenticated;
grant select,insert,update,delete on public.divas_days,public.divas_goals to authenticated;
create policy day_self on public.divas_days for all to authenticated
  using(user_id=(select auth.uid()) and (select divas_private.is_member()))
  with check(user_id=(select auth.uid()) and (select divas_private.is_member()));
create policy goal_self on public.divas_goals for all to authenticated
  using(user_id=(select auth.uid()) and (select divas_private.is_member()))
  with check(user_id=(select auth.uid()) and (select divas_private.is_member()));
create policy day_read on public.divas_days for select to authenticated using ((select divas_private.manages_agency()));
create policy goal_read on public.divas_goals for select to authenticated using ((select divas_private.manages_agency()));

-- Los PNG se publican en la misma transacción que sus metadatos. Se consultan por página.
create table public.divas_gifts(
  code text primary key check(code ~ '^[a-zA-Z0-9_-]{1,70}$'),
  name text not null check(length(btrim(name)) between 1 and 150),
  diamonds integer not null check(diamonds>=0),
  png text not null check(length(png) between 50 and 1500000 and left(png,33)='data:image/png;base64,iVBORw0KGgo')
);
alter table public.divas_gifts enable row level security;
revoke all on public.divas_gifts from public,anon,authenticated;
grant select,insert,update on public.divas_gifts to authenticated;
create policy gift_read on public.divas_gifts for select to authenticated using ((select divas_private.is_member()));
create policy gift_admin on public.divas_gifts for all to authenticated
  using((select divas_private.is_admin())) with check((select divas_private.is_admin()));
