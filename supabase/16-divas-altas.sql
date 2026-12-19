-- La dueña puede admitir emisoras, nunca dar rangos, eliminar ni cambiar credenciales.
create function divas_private.pending_members() returns jsonb language plpgsql stable
security definer set search_path='' as $$
begin
  if not divas_private.manages_agency() then raise insufficient_privilege; end if;
  return jsonb_build_object('approved_by_me',
    (select count(*) from public.divas_access_requests where status='approved' and reviewed_by=auth.uid()),
    'requests',coalesce((select jsonb_agg(jsonb_build_object('id',r.user_id,'name',r.display_name,
      'created',r.created_at,'email',u.email,'verified',u.email_confirmed_at is not null) order by r.created_at)
      from public.divas_access_requests r join auth.users u on u.id=r.user_id
      where r.status='pending' and not exists(select 1 from public.divas_members m where m.user_id=r.user_id)),
      '[]'::jsonb));
end;
$$;
create function divas_private.decide_request(target uuid, verdict text) returns void language plpgsql
security definer set search_path='' as $$
declare r public.divas_access_requests;
begin
  perform pg_advisory_xact_lock(hashtext('divas-members'));
  if not divas_private.manages_agency() then raise insufficient_privilege; end if;
  if verdict is null or verdict not in ('approve','reject') or target=auth.uid() then raise invalid_parameter_value; end if;
  select * into r from public.divas_access_requests where user_id=target and status='pending' for update;
  if not found or exists(select 1 from public.divas_members where user_id=target)
    then raise exception 'Esta solicitud ya fue revisada. Actualiza la lista.'; end if;
  if verdict='approve' then
    if not exists(select 1 from auth.users where id=target and email_confirmed_at is not null)
      then raise exception 'Aún falta confirmar el correo.'; end if;
    perform divas_private.check_member_capacity(target);
    insert into public.divas_members(user_id,display_name,role,active,account_title)
      values(target,r.display_name,'editor',true,'Emisora');
  end if;
  update public.divas_access_requests set status=case when verdict='approve' then 'approved' else 'rejected' end,
    reviewed_at=now(),reviewed_by=auth.uid() where user_id=target;
end;
$$;
create function public.divas_panel_requests() returns jsonb language sql stable security invoker
  set search_path='' as $$ select divas_private.pending_members() $$;
create function public.divas_panel_decide(target uuid,verdict text) returns void language sql volatile
  security invoker set search_path='' as $$ select divas_private.decide_request(target,verdict) $$;
revoke all on function divas_private.pending_members(),divas_private.decide_request(uuid,text),
  public.divas_panel_requests(),public.divas_panel_decide(uuid,text) from public,anon,authenticated;
grant execute on function divas_private.pending_members(),divas_private.decide_request(uuid,text),
  public.divas_panel_requests(),public.divas_panel_decide(uuid,text) to authenticated;
notify pgrst, 'reload schema';
