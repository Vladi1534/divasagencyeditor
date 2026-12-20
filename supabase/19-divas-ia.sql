-- Privilegio adicional, independiente de los rangos de Divas. Sin claves en la base.
create table divas_private.ai_access(
  member uuid primary key references public.divas_members(user_id) on delete cascade,
  controller boolean not null default false,
  enabled boolean not null default false
);
create unique index ai_one_controller on divas_private.ai_access(controller) where controller;
create table divas_private.ai_history(
  actor uuid not null, member uuid not null, enabled boolean not null,
  changed_at timestamptz not null default now()
);
create table divas_private.ai_meter(
  member uuid not null references public.divas_members(user_id) on delete cascade,
  day date not null, images boolean not null, used integer not null default 0,
  primary key(member,day,images)
);
alter table divas_private.ai_access enable row level security;
alter table divas_private.ai_history enable row level security;
alter table divas_private.ai_meter enable row level security;
revoke all on divas_private.ai_access,divas_private.ai_history,divas_private.ai_meter from public, anon, authenticated;
-- Si cambia la situación de la cuenta administradora, detener el alta inicial.
do $$
declare owner_id uuid;
begin
 select user_id into strict owner_id from public.divas_members where role='admin' and active;
 insert into divas_private.ai_access values(owner_id,true,true);
 insert into divas_private.ai_history(actor,member,enabled) values(owner_id,owner_id,true);
end $$;
create function divas_private.ai_state() returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare actor uuid:=auth.uid(); allowed boolean; administer boolean; site boolean; result jsonb;
begin
 select coalesce(a.enabled,false),coalesce(a.controller,false) and m.role='admin',
   (m.role='admin' or coalesce(m.account_title='Dueña',false))
 into allowed,administer,site from public.divas_members m left join divas_private.ai_access a on a.member=m.user_id
 where m.user_id=actor and m.active;
 if actor is null or not found then raise exception 'Acceso inactivo' using errcode='42501'; end if;
 result:=jsonb_build_object('enabled',allowed,'manage',administer,'site',site and allowed);
 if administer then
   result:=result||jsonb_build_object('people',(select jsonb_agg(jsonb_build_object('id',m.user_id,'name',m.display_name,'enabled',coalesce(a.enabled,false),'active',m.active,'self',m.user_id=actor) order by m.display_name,m.user_id)
    from public.divas_members m left join divas_private.ai_access a on a.member=m.user_id));
 end if;
 return result;
end $$;
create function divas_private.ai_set(person uuid,allow_ai boolean) returns jsonb
language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid();
begin
 if actor is null or allow_ai is null or not exists(
   select 1 from public.divas_members m join divas_private.ai_access a on a.member=m.user_id
   where m.user_id=actor and m.role='admin' and m.active and a.controller
 ) then raise exception 'Permiso reservado al creador' using errcode='42501'; end if;
 perform 1 from public.divas_members where user_id=person and (active or not allow_ai) for update;
 if not found then raise exception 'Comprueba que la cuenta siga activa'; end if;
 insert into divas_private.ai_access(member,enabled) values(person,allow_ai)
 on conflict(member) do update set enabled=excluded.enabled;
 insert into divas_private.ai_history(actor,member,enabled) values(actor,person,allow_ai);
 return divas_private.ai_state();
end $$;
create function divas_private.ai_take(kind text) returns boolean
language plpgsql security definer set search_path='' as $$
declare actor uuid:=auth.uid(); pic boolean:=kind in ('create','edit'); n integer;
begin
 if actor is null or kind is null or kind not in ('chat','site','create','edit','tool') or not exists(
   select 1 from public.divas_members m join divas_private.ai_access a on a.member=m.user_id
   where m.user_id=actor and m.active and a.enabled
     and (kind<>'site' or m.role='admin' or m.account_title='Dueña')
 ) then return false; end if;
 insert into divas_private.ai_meter as meter(member,day,images,used)
 values(actor,(now() at time zone 'America/Santiago')::date,pic,1)
 on conflict(member,day,images) do update set used=meter.used+1
 where meter.used < case when pic then 3 else 20 end returning used into n;
 return n is not null;
end $$;
create function public.divas_ai_state() returns jsonb language sql stable security invoker set search_path='' as $$select divas_private.ai_state()$$;
create function public.divas_ai_set(person uuid,allow_ai boolean) returns jsonb language sql security invoker set search_path='' as $$select divas_private.ai_set(person,allow_ai)$$;
create function public.divas_ai_take(kind text) returns boolean language sql security invoker set search_path='' as $$select divas_private.ai_take(kind)$$;
revoke all on function divas_private.ai_state(),divas_private.ai_set(uuid,boolean),divas_private.ai_take(text),public.divas_ai_state(),public.divas_ai_set(uuid,boolean),public.divas_ai_take(text) from public,anon;
grant execute on function divas_private.ai_state(),divas_private.ai_set(uuid,boolean),divas_private.ai_take(text),public.divas_ai_state(),public.divas_ai_set(uuid,boolean),public.divas_ai_take(text) to authenticated;
